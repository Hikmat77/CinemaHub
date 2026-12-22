using Application.Common;
using Application.Contracts;
using Application.DTOs.Room;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

// «Ҳамроҳ»
public class RoomService(
    IRoomRepository repository,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork,
    INotificationService notificationService) : IRoomService
{
    private const int MaxMembers = 10;
    private const int MaxOptions = 10;

    private readonly IRoomRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;
    private readonly INotificationService _notificationService = notificationService;

    public async Task<GenericResponse<GetRoomDetailsDto>> CreateAsync(CreateRoomDto dto)
    {
        if (_currentUser.UserId is not { } userId) return Fail("Аввал ба система дароед", 401);

        var code = CodeGenerator.RoomCode();
        while (await _repository.CodeExistsAsync(code)) code = CodeGenerator.RoomCode();

        await _repository.AddAsync(new Room
        {
            Code = code,
            Name = dto.Name.Trim(),
            OwnerId = userId,
            Members = [new RoomMember { UserId = userId }]
        });
        return await DetailsAsync(code, userId, "Хона сохта шуд, кодро ба дӯстон фиристед", 201);
    }

    public async Task<GenericResponse<List<GetRoomDto>>> GetMyAsync()
    {
        if (_currentUser.UserId is not { } userId)
            return GenericResponse<List<GetRoomDto>>.Fail("Аввал ба система дароед", 401);

        var rooms = await _repository.GetMyAsync(userId);
        return GenericResponse<List<GetRoomDto>>.Ok(rooms.Select(x => new GetRoomDto(
            x.Id, x.Code, x.Name, x.OwnerId, x.Status, x.SelectedShowtimeId, x.Members.Count)).ToList());
    }

    public async Task<GenericResponse<GetRoomDetailsDto>> GetByCodeAsync(string code)
    {
        if (_currentUser.UserId is not { } userId) return Fail("Аввал ба система дароед", 401);
        return await DetailsAsync(Normalize(code), userId, "Муваффақ");
    }

    public Task<GenericResponse<GetRoomDetailsDto>> JoinAsync(string code) =>
        ChangeAsync(code, "Шумо ба хона даромадед", (room, userId) =>
        {
            if (room.Status == RoomStatus.Closed) return Error("Хона баста аст", 409);
            if (IsMember(room, userId)) return Error("Шумо аллакай дар ин хона ҳастед", 409);
            if (room.Members.Count >= MaxMembers) return Error($"Хона пур аст ({MaxMembers} нафар)", 409);

            room.Members.Add(new RoomMember { UserId = userId });
            return NoError;
        });

    public Task<GenericResponse<bool>> LeaveAsync(string code) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (_currentUser.UserId is not { } userId)
                return GenericResponse<bool>.Fail("Аввал ба система дароед", 401);

            var room = await GetLockedAsync(code);
            if (room is null) return GenericResponse<bool>.Fail("Хона ёфт нашуд", 404);

            var member = room.Members.FirstOrDefault(x => x.UserId == userId);
            if (member is null) return GenericResponse<bool>.Fail("Шумо аъзои ин хона нестед", 403);
            if (room.OwnerId == userId)
                return GenericResponse<bool>.Fail("Соҳиб баромада наметавонад, хонаро пӯшед", 409);
            if ((await _repository.GetActiveBookingsAsync(room.Id)).Any(x => x.UserId == userId))
                return GenericResponse<bool>.Fail("Шумо дар ин хона брон доред", 409);

            var vote = (await _repository.GetVotesAsync(room.Id)).FirstOrDefault(x => x.UserId == userId);
            if (vote is not null) _repository.RemoveVote(vote);
            _repository.RemoveMember(member);
            await _repository.SaveAsync();
            return GenericResponse<bool>.Ok(true, "Шумо аз хона баромадед");
        });

    public Task<GenericResponse<GetRoomDetailsDto>> AddOptionAsync(string code, AddRoomOptionDto dto) =>
        ChangeAsync(code, "Вариант илова шуд", async (room, userId) =>
        {
            if (!IsMember(room, userId)) return ("Шумо аъзои ин хона нестед", 403);
            if (room.Status != RoomStatus.Voting) return ("Овоздиҳӣ тамом шудааст", 409);
            if (room.Options.Any(x => x.ShowtimeId == dto.ShowtimeId)) return ("Ин сеанс аллакай дар рӯйхат аст", 409);
            if (room.Options.Count >= MaxOptions) return ($"Аз {MaxOptions} вариант зиёд намешавад", 409);

            var showtime = await _repository.GetShowtimeAsync(dto.ShowtimeId);
            if (showtime is null) return ("Сеанс ёфт нашуд", 404);
            if (!IsOpen(showtime)) return ("Сеанс бекор шудааст ё аллакай сар шудааст", 409);

            room.Options.Add(new RoomOption { ShowtimeId = dto.ShowtimeId });
            return null;
        });

    public Task<GenericResponse<GetRoomDetailsDto>> RemoveOptionAsync(string code, int optionId) =>
        ChangeAsync(code, "Вариант нест шуд", (room, userId) =>
        {
            if (room.OwnerId != userId) return Error("Фақат соҳиби хона вариантро нест мекунад", 403);
            if (room.Status != RoomStatus.Voting) return Error("Овоздиҳӣ тамом шудааст", 409);

            var option = room.Options.FirstOrDefault(x => x.Id == optionId);
            if (option is null) return Error("Вариант ёфт нашуд", 404);

            _repository.RemoveOption(option);
            return NoError;
        });

    public Task<GenericResponse<GetRoomDetailsDto>> VoteAsync(string code, VoteDto dto) =>
        ChangeAsync(code, "Овози шумо қабул шуд", async (room, userId) =>
        {
            if (!IsMember(room, userId)) return ("Шумо аъзои ин хона нестед", 403);
            if (room.Status != RoomStatus.Voting) return ("Овоздиҳӣ тамом шудааст", 409);
            if (room.Options.All(x => x.Id != dto.OptionId)) return ("Вариант ёфт нашуд", 404);

            // Як нафар = як овоз: овози дуюм аввалиро иваз мекунад
            var vote = (await _repository.GetVotesAsync(room.Id)).FirstOrDefault(x => x.UserId == userId);
            if (vote is null)
                _repository.AddVote(new RoomVote { RoomId = room.Id, UserId = userId, RoomOptionId = dto.OptionId });
            else vote.RoomOptionId = dto.OptionId;
            return null;
        });

    public Task<GenericResponse<GetRoomDetailsDto>> FinishVotingAsync(string code) =>
        ChangeAsync(code, "Сеанс интихоб шуд, ҳар кас ҷойи худро гирад", async (room, userId) =>
        {
            if (room.OwnerId != userId) return ("Фақат соҳиби хона овоздиҳиро тамом мекунад", 403);
            if (room.Status != RoomStatus.Voting) return ("Овоздиҳӣ аллакай тамом шудааст", 409);

            var votes = await _repository.GetVotesAsync(room.Id);
            // Баробар бошад — варианти аввал
            var winner = room.Options.Where(x => IsOpen(x.Showtime))
                .OrderByDescending(x => votes.Count(v => v.RoomOptionId == x.Id)).ThenBy(x => x.Id).FirstOrDefault();
            if (winner is null) return ("Сеанси мувофиқ нест, вариант илова кунед", 409);

            room.Status = RoomStatus.Booking;
            room.SelectedShowtimeId = winner.ShowtimeId;

            foreach (var member in room.Members.Where(x => x.UserId != userId).ToList())
                await _notificationService.SendAsync(member.UserId, "Ҳамроҳ: сеанс интихоб шуд",
                    $"Хонаи «{room.Name}» ({room.Code}): акнун ҷойи худро гиред");
            return null;
        });

    public Task<GenericResponse<GetRoomDetailsDto>> CloseAsync(string code) =>
        ChangeAsync(code, "Хона баста шуд", (room, userId) =>
        {
            if (room.OwnerId != userId) return Error("Фақат соҳиб хонаро мепӯшад", 403);
            if (room.Status == RoomStatus.Closed) return Error("Хона аллакай баста аст", 409);

            room.Status = RoomStatus.Closed;
            return NoError;
        });

    // Қолаби умумӣ: қулф → санҷиш ва тағйирот → захира → ҳолати нави хона
    private Task<GenericResponse<GetRoomDetailsDto>> ChangeAsync(
        string code, string message, Func<Room, int, Task<(string Message, int Code)?>> change) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (_currentUser.UserId is not { } userId) return Fail("Аввал ба система дароед", 401);

            var room = await GetLockedAsync(code);
            if (room is null) return Fail("Хона ёфт нашуд", 404);

            var error = await change(room, userId);
            if (error is not null) return Fail(error.Value.Message, error.Value.Code);

            await _repository.SaveAsync();
            return await DetailsAsync(room.Code, userId, message);
        });

    private async Task<Room?> GetLockedAsync(string code)
    {
        code = Normalize(code);
        await _repository.LockAsync(code);
        return await _repository.GetByCodeAsync(code);
    }

    private async Task<GenericResponse<GetRoomDetailsDto>> DetailsAsync(
        string code, int userId, string message, int statusCode = 200)
    {
        var room = await _repository.GetDetailsAsync(code);
        if (room is null) return Fail("Хона ёфт нашуд", 404);
        if (!IsMember(room, userId)) return Fail("Шумо аъзои ин хона нестед", 403);

        var votes = await _repository.GetVotesAsync(room.Id);
        var bookings = await _repository.GetActiveBookingsAsync(room.Id);

        var members = room.Members.OrderBy(x => x.Id).Select(x =>
        {
            var own = bookings.Where(b => b.UserId == x.UserId).ToList();
            return new RoomMemberDto(
                x.UserId, x.User.FullName, x.UserId == room.OwnerId, votes.Any(v => v.UserId == x.UserId),
                own.Count > 0, own.Count > 0 && own.All(b => b.Status == BookingStatus.Paid),
                own.SelectMany(b => b.Seats).OrderBy(s => s.Seat.Row).ThenBy(s => s.Seat.Number)
                    .Select(s => $"Қатор {s.Seat.Row}, ҷой {s.Seat.Number}").ToList());
        }).ToList();

        var options = room.Options.OrderBy(x => x.Id).Select(x => new RoomOptionDto(
            x.Id, x.ShowtimeId, x.Showtime.Movie.Title, x.Showtime.Hall.Cinema.Name, x.Showtime.Hall.Name,
            x.Showtime.StartsAt, x.Showtime.BasePrice, votes.Count(v => v.RoomOptionId == x.Id))).ToList();

        return GenericResponse<GetRoomDetailsDto>.Ok(new GetRoomDetailsDto(
            room.Id, room.Code, room.Name, room.OwnerId, room.Status, room.SelectedShowtimeId,
            votes.FirstOrDefault(x => x.UserId == userId)?.RoomOptionId, members, options), message, statusCode);
    }

    private static string Normalize(string code) => code.Trim().ToUpperInvariant();

    private static bool IsMember(Room room, int userId) => room.Members.Any(x => x.UserId == userId);

    private static bool IsOpen(Showtime showtime) =>
        showtime.Status == ShowtimeStatus.Scheduled && showtime.StartsAt > DateTime.UtcNow;

    private static readonly Task<(string Message, int Code)?> NoError =
        Task.FromResult<(string Message, int Code)?>(null);

    private static Task<(string Message, int Code)?> Error(string message, int code) =>
        Task.FromResult<(string Message, int Code)?>((message, code));

    private static GenericResponse<GetRoomDetailsDto> Fail(string message, int statusCode) =>
        GenericResponse<GetRoomDetailsDto>.Fail(message, statusCode);
}

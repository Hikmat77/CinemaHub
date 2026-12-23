using Application.Common;
using Application.Contracts;
using Application.DTOs.Waitlist;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class WaitlistEntryService(
    IWaitlistRepository repository,
    IShowtimeRepository showtimeRepository,
    ISeatFinder seatFinder,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork) : IWaitlistEntryService
{
    private const string LoginRequired = "Аввал ба система дароед";

    private readonly IWaitlistRepository _repository = repository;
    private readonly IShowtimeRepository _showtimeRepository = showtimeRepository;
    private readonly ISeatFinder _seatFinder = seatFinder;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public async Task<GenericResponse<List<GetWaitlistEntryDto>>> GetMyAsync() =>
        _currentUser.UserId is { } userId
            ? GenericResponse<List<GetWaitlistEntryDto>>.Ok(await _repository.GetMyAsync(userId))
            : GenericResponse<List<GetWaitlistEntryDto>>.Fail(LoginRequired, 401);

    public Task<GenericResponse<GetWaitlistEntryDto>> JoinAsync(JoinWaitlistDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (_currentUser.UserId is not { } userId) return Fail(LoginRequired, 401);

            var showtime = await _showtimeRepository.GetByIdAsync(dto.ShowtimeId);
            if (showtime is null) return Fail("Сеанс ёфт нашуд", 404);
            if (showtime.Status != ShowtimeStatus.Scheduled) return Fail("Сеанс бекор шудааст", 409);
            if (showtime.StartsAt <= DateTime.UtcNow) return Fail("Сеанс аллакай сар шудааст", 409);

            await _repository.LockAsync(showtime.Id);
            if ((await _seatFinder.FindBestAsync(showtime.Id, 1)).Count > 0)
                return Fail("Дар зал ҷойи холӣ ҳаст, метавонед брон кунед", 409);
            if (await _repository.IsWaitingAsync(showtime.Id, userId))
                return Fail("Шумо аллакай дар рӯйхати интизорӣ ҳастед", 409);

            var entry = new WaitlistEntry { ShowtimeId = showtime.Id, UserId = userId };
            await _repository.ReplaceAsync(entry);
            return GenericResponse<GetWaitlistEntryDto>.Ok(new GetWaitlistEntryDto(
                entry.Id, showtime.Id, showtime.MovieTitle, showtime.CinemaName, showtime.HallName,
                showtime.StartsAt, entry.Status, entry.CreatedAt), "Шумо ба рӯйхати интизорӣ дохил шудед", 201);
        });

    public async Task<GenericResponse<bool>> LeaveAsync(int id)
    {
        if (_currentUser.UserId is not { } userId) return GenericResponse<bool>.Fail(LoginRequired, 401);
        return await _repository.DeleteAsync(id, userId)
            ? GenericResponse<bool>.Ok(true, "Шумо аз рӯйхати интизорӣ баромадед")
            : GenericResponse<bool>.Fail("Дар рӯйхати интизорӣ ёфт нашуд", 404);
    }

    private static GenericResponse<GetWaitlistEntryDto> Fail(string message, int statusCode) =>
        GenericResponse<GetWaitlistEntryDto>.Fail(message, statusCode);
}

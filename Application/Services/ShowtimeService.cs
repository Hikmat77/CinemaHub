using Application.Common;
using Application.Contracts;
using Application.DTOs.Showtime;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class ShowtimeService(
    IShowtimeRepository repository,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork,
    ITicketFlow ticketFlow,
    IBookingFlow bookingFlow) : IShowtimeService
{
    private const int SmartDiscountPercent = 20;
    private const int SmartDiscountHours = 2;
    private const int SmartDiscountMaxFilledPercent = 30;

    private readonly IShowtimeRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;
    private readonly ITicketFlow _ticketFlow = ticketFlow;
    private readonly IBookingFlow _bookingFlow = bookingFlow;

    public async Task<PagedResponse<GetShowtimeDto>> GetAllAsync(ShowtimeFilter filter)
    {
        var totalCount = await _repository.CountAsync(filter);
        var showtimes = await _repository.GetPagedAsync(filter);
        return PagedResponse<GetShowtimeDto>.Ok(showtimes, totalCount, filter);
    }

    public async Task<GenericResponse<GetShowtimeDto>> GetByIdAsync(int id)
    {
        var showtime = await _repository.GetByIdAsync(id);
        return showtime is null ? Fail("Сеанс ёфт нашуд", 404) : GenericResponse<GetShowtimeDto>.Ok(showtime);
    }

    public Task<GenericResponse<GetShowtimeDto>> CreateAsync(SaveShowtimeDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var showtime = new Showtime();
            var error = await FillAsync(showtime, dto);
            if (error is not null) return error;

            await _repository.AddAsync(showtime);
            return await OkAsync(showtime.Id, "Сеанс сохта шуд", 201);
        });

    public Task<GenericResponse<GetShowtimeDto>> UpdateAsync(int id, SaveShowtimeDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var (showtime, error) = await LockOwnAsync(id);
            if (showtime is null) return error!;
            if (showtime.StartsAt <= DateTime.UtcNow) return Fail("Сеанс аллакай сар шудааст", 409);
            if (await _repository.HasTakenSeatsAsync(id))
                return Fail("Ҷойҳо аллакай гирифта шудаанд, сеансро иваз кардан намешавад", 409);

            error = await FillAsync(showtime, dto);
            if (error is not null) return error;

            await _repository.SaveAsync();
            return await OkAsync(id, "Сеанс иваз шуд");
        });

    public Task<GenericResponse<GetShowtimeDto>> CancelAsync(int id, CancelShowtimeDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var (showtime, error) = await LockOwnAsync(id);
            if (showtime is null) return error!;
            if (showtime.EndsAt <= DateTime.UtcNow) return Fail("Сеанс аллакай тамом шудааст", 409);

            showtime.Status = ShowtimeStatus.Cancelled;
            await _repository.SaveAsync();
            await _ticketFlow.CancelForShowtimeAsync(id, dto.Reason.Trim());
            await _bookingFlow.CancelForShowtimeAsync(id);

            return await OkAsync(id, "Сеанс бекор шуд");
        });

    public async Task<int> ApplySmartDiscountAsync()
    {
        var showtimes = await _repository.GetForDiscountAsync(
            DateTime.UtcNow.AddHours(SmartDiscountHours), SmartDiscountMaxFilledPercent, SmartDiscountPercent);
        foreach (var showtime in showtimes) showtime.DiscountPercent = SmartDiscountPercent;
        await _repository.SaveAsync();
        return showtimes.Count;
    }

    private async Task<(Showtime? Showtime, GenericResponse<GetShowtimeDto>? Error)> LockOwnAsync(int id)
    {
        var cinemaId = await _repository.GetCinemaIdAsync(id);
        if (cinemaId is null) return (null, Fail("Сеанс ёфт нашуд", 404));
        if (!_currentUser.CanManageCinema(cinemaId.Value)) return (null, Fail("Ин филиали шумо нест", 403));

        var showtime = await _repository.LockAsync(id);
        return showtime!.Status == ShowtimeStatus.Cancelled
            ? (null, Fail("Сеанс аллакай бекор шудааст", 409))
            : (showtime, null);
    }

    private async Task<GenericResponse<GetShowtimeDto>?> FillAsync(Showtime showtime, SaveShowtimeDto dto)
    {
        var hall = await _repository.LockHallAsync(dto.HallId);
        if (hall is null) return Fail("Зал ёфт нашуд", 404);
        if (!_currentUser.CanManageCinema(hall.CinemaId)) return Fail("Ин филиали шумо нест", 403);
        if (!hall.IsActive || !hall.Cinema.IsActive) return Fail("Зал ё кинотеатр ғайрифаъол аст", 409);

        var movie = await _repository.GetMovieAsync(dto.MovieId);
        if (movie is null) return Fail("Филм ёфт нашуд", 404);
        if (movie.Status == MovieStatus.Finished) return Fail("Намоиши ин филм тамом шудааст", 409);

        var startsAt = dto.StartsAt.ToUniversalTime();
        if (startsAt <= DateTime.UtcNow) return Fail("Вақти сеанс бояд дар оянда бошад");
        if (startsAt > DateTime.UtcNow.AddYears(1)) return Fail("Сеансро то 1 сол пеш гузоштан мумкин");

        var endsAt = ShowtimeRules.GetEndsAt(startsAt, movie.DurationMinutes);
        if (!ShowtimeRules.FitsWorkingHours(
                AppTime.ToLocal(startsAt), AppTime.ToLocal(endsAt), hall.Cinema.OpensAt, hall.Cinema.ClosesAt))
            return Fail($"Сеанс ба соатҳои корӣ ({hall.Cinema.OpensAt:HH\\:mm}–{hall.Cinema.ClosesAt:HH\\:mm}) намеғунҷад");
        if (await _repository.HallIsBusyAsync(hall.Id, startsAt, endsAt, showtime.Id))
            return Fail("Дар ин вақт зал банд аст", 409);

        if (showtime.StartsAt != startsAt) showtime.DiscountPercent = 0;
        showtime.MovieId = movie.Id;
        showtime.HallId = hall.Id;
        showtime.StartsAt = startsAt;
        showtime.EndsAt = endsAt;
        showtime.BasePrice = dto.BasePrice;
        return null;
    }

    private async Task<GenericResponse<GetShowtimeDto>> OkAsync(int id, string message, int statusCode = 200) =>
        GenericResponse<GetShowtimeDto>.Ok((await _repository.GetByIdAsync(id))!, message, statusCode);

    private static GenericResponse<GetShowtimeDto> Fail(string message, int statusCode = 400) =>
        GenericResponse<GetShowtimeDto>.Fail(message, statusCode);
}

using Application.Common;
using Application.Contracts;
using Application.DTOs.Screening;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class ScreeningService(
    IScreeningRepository repository,
    IShowtimeRepository showtimeRepository,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork,
    IPaymentFlow paymentFlow,
    ISeatFinder seatFinder,
    IBookingFlow bookingFlow,
    ITicketFlow ticketFlow,
    INotificationService notificationService) : IScreeningService
{
    private readonly IScreeningRepository _repository = repository;
    private readonly IShowtimeRepository _showtimeRepository = showtimeRepository;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;
    private readonly IPaymentFlow _paymentFlow = paymentFlow;
    private readonly ISeatFinder _seatFinder = seatFinder;
    private readonly IBookingFlow _bookingFlow = bookingFlow;
    private readonly ITicketFlow _ticketFlow = ticketFlow;
    private readonly INotificationService _notificationService = notificationService;

    public async Task<PagedResponse<GetScreeningDto>> GetAllAsync(ScreeningFilter filter)
    {
        var totalCount = await _repository.CountAsync(filter);
        var screenings = await _repository.GetPagedAsync(filter);
        return PagedResponse<GetScreeningDto>.Ok(screenings, totalCount, filter);
    }

    public async Task<GenericResponse<GetScreeningDto>> GetByIdAsync(int id)
    {
        var screening = await _repository.GetDtoAsync(id);
        return screening is null
            ? Fail("Пешниҳод ёфт нашуд", 404)
            : GenericResponse<GetScreeningDto>.Ok(screening);
    }

    public async Task<GenericResponse<List<GetPledgeDto>>> GetMyPledgesAsync()
    {
        if (_currentUser.UserId is not { } userId)
            return GenericResponse<List<GetPledgeDto>>.Fail("Аввал ворид шавед", 401);

        return GenericResponse<List<GetPledgeDto>>.Ok(await _repository.GetMyPledgesAsync(userId));
    }

    public async Task<GenericResponse<GetScreeningDto>> ProposeAsync(ProposeScreeningDto dto)
    {
        if (_currentUser.UserId is not { } userId) return Fail("Аввал ворид шавед", 401);

        var movie = await _showtimeRepository.GetMovieAsync(dto.MovieId);
        if (movie is null) return Fail("Филм ёфт нашуд", 404);
        if (movie.Status == MovieStatus.Finished) return Fail("Намоиши ин филм тамом шудааст", 409);

        var cinema = await _repository.GetCinemaAsync(dto.CinemaId);
        if (cinema is null) return Fail("Кинотеатр ёфт нашуд", 404);
        if (!cinema.IsActive) return Fail("Кинотеатр ғайрифаъол аст", 409);

        var startsAt = dto.StartsAt.ToUniversalTime();
        var timeError = ShowtimeRules.CheckTime(startsAt, movie.DurationMinutes, cinema);
        if (timeError is not null) return Fail(timeError);

        var screening = new ScreeningRequest
        {
            MovieId = movie.Id,
            CinemaId = cinema.Id,
            CreatedByUserId = userId,
            StartsAt = startsAt
        };
        await _repository.AddAsync(screening);
        return await OkAsync(screening.Id, "Пешниҳод фиристода шуд", 201);
    }

    public Task<GenericResponse<GetScreeningDto>> ApproveAsync(int id, ApproveScreeningDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var (screening, error) = await LockProposedAsync(id);
            if (screening is null) return error!;

            var hall = await _showtimeRepository.LockHallAsync(dto.HallId);
            if (hall is null || hall.CinemaId != screening.CinemaId) return Fail("Зал дар ин кинотеатр ёфт нашуд", 404);
            if (!hall.IsActive || !hall.Cinema.IsActive) return Fail("Зал ё кинотеатр ғайрифаъол аст", 409);
            if (screening.Movie.Status == MovieStatus.Finished) return Fail("Намоиши ин филм тамом шудааст", 409);

            var timeError = ShowtimeRules.CheckTime(screening.StartsAt, screening.Movie.DurationMinutes, hall.Cinema);
            if (timeError is not null) return Fail(timeError, 409);

            var deadline = dto.Deadline.ToUniversalTime();
            if (deadline <= DateTime.UtcNow || deadline >= screening.StartsAt)
                return Fail("Мӯҳлат бояд дар оянда ва пеш аз сари сеанс бошад");
            if (dto.MinSeats > await _repository.CountWorkingSeatsAsync(hall.Id))
                return Fail("Дар зал ин қадар ҷой нест");

            var endsAt = ShowtimeRules.GetEndsAt(screening.StartsAt, screening.Movie.DurationMinutes);
            if (await _showtimeRepository.HallIsBusyAsync(hall.Id, screening.StartsAt, endsAt, 0))
                return Fail("Дар ин вақт зал банд аст", 409);

            screening.HallId = hall.Id;
            screening.PricePerSeat = dto.PricePerSeat;
            screening.MinSeats = dto.MinSeats;
            screening.Deadline = deadline;
            screening.Status = ScreeningStatus.Collecting;
            await _repository.SaveAsync();

            await _notificationService.SendAsync(screening.CreatedByUserId, "Пешниҳоди шумо қабул шуд",
                $"{Describe(screening)}. Барои кушодани сеанс {dto.MinSeats} ҷой лозим аст");
            return await OkAsync(id, "Ҷамъоварӣ сар шуд");
        });

    public Task<GenericResponse<GetScreeningDto>> RejectAsync(int id) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var (screening, error) = await LockProposedAsync(id);
            if (screening is null) return error!;

            screening.Status = ScreeningStatus.Rejected;
            await _repository.SaveAsync();

            await _notificationService.SendAsync(
                screening.CreatedByUserId, "Пешниҳоди шумо рад шуд", Describe(screening));
            return await OkAsync(id, "Пешниҳод рад шуд");
        });

    public Task<GenericResponse<GetPledgeDto>> PledgeAsync(int id, CreatePledgeDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (_currentUser.UserId is not { } userId) return FailPledge("Аввал ворид шавед", 401);

            var collected = await _repository.TryCollectAsync(id, dto.SeatsCount);
            var screening = await _repository.GetByIdAsync(id);
            if (screening is null) return FailPledge("Пешниҳод ёфт нашуд", 404);
            if (!collected)
                return FailPledge(screening.Status == ScreeningStatus.Collecting && screening.Deadline > DateTime.UtcNow
                    ? "Ин қадар ҷойи холӣ намондааст"
                    : "Ҷамъоварӣ барои ин сеанс кушода нест", 409);

            var hall = await _showtimeRepository.LockHallAsync(screening.HallId!.Value);
            if (hall is null || !hall.IsActive || !hall.Cinema.IsActive)
                return FailPledge("Зал ё кинотеатр ғайрифаъол аст", 409);

            var pledge = new ScreeningPledge
            {
                ScreeningRequestId = id,
                UserId = userId,
                SeatsCount = dto.SeatsCount,
                Amount = dto.SeatsCount * screening.PricePerSeat!.Value
            };
            await _repository.AddPledgeAsync(pledge);

            var charge = await _paymentFlow.ChargeAsync(new ChargeRequest(
                PaymentPurpose.ScreeningPledge, pledge.Id, screening.CinemaId, userId,
                pledge.Amount, PaymentMethod.TestCard, dto.TestCard));
            if (!charge.Success) return FailPledge(charge.Message, charge.StatusCode);

            pledge.PaymentId = charge.Data;
            await _repository.SaveAsync();

            if (screening.CollectedSeats >= screening.MinSeats)
            {
                var confirmed = await ConfirmAsync(screening);
                if (!confirmed.Success) return FailPledge(confirmed.Message, confirmed.StatusCode);
            }

            return GenericResponse<GetPledgeDto>.Ok(
                (await _repository.GetPledgeDtoAsync(pledge.Id))!, "Пул қабул шуд", 201);
        });

    public Task<List<int>> GetExpiredIdsAsync() => _repository.GetExpiredIdsAsync();

    public Task<GenericResponse<bool>> ExpireAsync(int id) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (!await _repository.TryFailAsync(id))
                return GenericResponse<bool>.Fail("Ҷамъоварӣ аллакай баста аст", 409);

            var screening = (await _repository.GetByIdAsync(id))!;
            var pledges = await _repository.GetActivePledgesAsync(id);
            foreach (var pledge in pledges)
            {
                var refund = await _paymentFlow.RefundAsync(
                    pledge.PaymentId!.Value, pledge.Amount, "«Сеанси мардумӣ»: одам ҷамъ нашуд");
                if (!refund.Success) return GenericResponse<bool>.Fail(refund.Message, refund.StatusCode);
                pledge.Status = PledgeStatus.Refunded;
            }
            await _repository.SaveAsync();

            foreach (var pledge in pledges)
                await _notificationService.SendAsync(pledge.UserId, "Одам ҷамъ нашуд, пул баргашт",
                    $"{Describe(screening)}. {pledge.Amount:0.00} сомонӣ баргашт");
            return GenericResponse<bool>.Ok(true, "Ҷамъоварӣ баста шуд");
        });

    private async Task<GenericResponse<bool>> ConfirmAsync(ScreeningRequest screening)
    {
        var showtime = new Showtime
        {
            MovieId = screening.MovieId,
            HallId = screening.HallId!.Value,
            StartsAt = screening.StartsAt,
            EndsAt = ShowtimeRules.GetEndsAt(screening.StartsAt, screening.Movie.DurationMinutes),
            BasePrice = screening.PricePerSeat!.Value
        };
        await _showtimeRepository.AddAsync(showtime);
        if (!await _repository.TryConfirmAsync(screening.Id, showtime.Id))
            return GenericResponse<bool>.Fail("Ҷамъоварӣ аллакай баста аст", 409);

        var pledges = await _repository.GetActivePledgesAsync(screening.Id);
        foreach (var pledge in pledges)
        {
            var seatIds = await _seatFinder.FindBestAsync(showtime.Id, pledge.SeatsCount);
            if (seatIds.Count < pledge.SeatsCount)
                return GenericResponse<bool>.Fail("Дар зал ҷойи холӣ намерасад", 409);

            var booking = await _bookingFlow.CreatePaidAsync(
                pledge.UserId, showtime.Id, seatIds, screening.PricePerSeat.Value);
            if (!booking.Success) return GenericResponse<bool>.Fail(booking.Message, booking.StatusCode);

            await _ticketFlow.CreateForBookingAsync(booking.Data, pledge.PaymentId!.Value);
            pledge.Status = PledgeStatus.Converted;
        }
        await _repository.SaveAsync();

        foreach (var pledge in pledges)
            await _notificationService.SendAsync(pledge.UserId, "Сеанс кушода шуд!",
                $"{Describe(screening)}. Шумораи билетҳо: {pledge.SeatsCount}");
        return GenericResponse<bool>.Ok(true);
    }

    private async Task<(ScreeningRequest? Screening, GenericResponse<GetScreeningDto>? Error)> LockProposedAsync(int id)
    {
        var screening = await _repository.LockAsync(id);
        if (screening is null) return (null, Fail("Пешниҳод ёфт нашуд", 404));
        if (!_currentUser.CanManageCinema(screening.CinemaId)) return (null, Fail("Ин филиали шумо нест", 403));
        return screening.Status == ScreeningStatus.Proposed
            ? (screening, null)
            : (null, Fail("Ин пешниҳод аллакай баррасӣ шудааст", 409));
    }

    private static string Describe(ScreeningRequest screening) =>
        $"«{screening.Movie.Title}», {AppTime.ToLocal(screening.StartsAt):dd.MM.yyyy HH:mm}";

    private async Task<GenericResponse<GetScreeningDto>> OkAsync(int id, string message, int statusCode = 200) =>
        GenericResponse<GetScreeningDto>.Ok((await _repository.GetDtoAsync(id))!, message, statusCode);

    private static GenericResponse<GetScreeningDto> Fail(string message, int statusCode = 400) =>
        GenericResponse<GetScreeningDto>.Fail(message, statusCode);

    private static GenericResponse<GetPledgeDto> FailPledge(string message, int statusCode) =>
        GenericResponse<GetPledgeDto>.Fail(message, statusCode);
}

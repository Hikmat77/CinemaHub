using Application.Common;
using Application.Contracts;
using Application.DTOs.Booking;
using Application.Interfaces;
using Domain.Constants;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class BookingService(
    IBookingRepository repository,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork,
    IUserGuardService userGuard,
    IPriceService priceService,
    IPromoCodeService promoCodeService,
    ILoyaltyService loyaltyService,
    IWaitlistService waitlistService,
    ISeatFinder seatFinder) : IBookingService
{
    private const int HoldMinutes = 10;
    private const int MaxSeats = 8;
    private const decimal MaxBonusShare = 0.5m;

    private readonly IBookingRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;
    private readonly IUserGuardService _userGuard = userGuard;
    private readonly IPriceService _priceService = priceService;
    private readonly IPromoCodeService _promoCodeService = promoCodeService;
    private readonly ILoyaltyService _loyaltyService = loyaltyService;
    private readonly IWaitlistService _waitlistService = waitlistService;
    private readonly ISeatFinder _seatFinder = seatFinder;

    public async Task<GenericResponse<SeatMapDto>> GetSeatMapAsync(int showtimeId)
    {
        var showtime = await _repository.GetShowtimeAsync(showtimeId);
        if (showtime is null) return GenericResponse<SeatMapDto>.Fail("Сеанс ёфт нашуд", 404);

        var seats = await _repository.GetHallSeatsAsync(showtime.HallId);
        var taken = await _repository.GetTakenSeatsAsync(showtimeId);
        var prices = await _priceService.GetPricesAsync(showtimeId, seats.Select(x => x.Id).ToList());

        var items = seats.Select(x => new SeatMapItemDto(
            x.Id, x.Row, x.Number, x.Type, GetState(x, taken), prices.GetValueOrDefault(x.Id))).ToList();

        return GenericResponse<SeatMapDto>.Ok(new SeatMapDto(
            showtime.Id, showtime.HallId, showtime.Hall.Name,
            showtime.Hall.RowsCount, showtime.Hall.SeatsPerRow, items));
    }

    public async Task<GenericResponse<BestSeatsDto>> GetBestSeatsAsync(int showtimeId, int count)
    {
        if (count is < 1 or > MaxSeats)
            return GenericResponse<BestSeatsDto>.Fail($"Шумораи ҷойҳо аз 1 то {MaxSeats} бошад");

        var closed = CheckShowtime(await _repository.GetShowtimeAsync(showtimeId));
        if (closed is not null) return GenericResponse<BestSeatsDto>.Fail(closed.Value.Message, closed.Value.Code);

        var seatIds = await _seatFinder.FindBestAsync(showtimeId, count);
        if (seatIds.Count < count) return GenericResponse<BestSeatsDto>.Fail("Ин қадар ҷойи холӣ нест", 409);

        var seats = (await _repository.GetSeatsAsync(seatIds)).OrderBy(x => x.Row).ThenBy(x => x.Number).ToList();
        var prices = await _priceService.GetPricesAsync(showtimeId, seatIds);

        // Паҳлуи ҳам: як қатор ва рақамҳо пайдарпай
        var together = seats.All(x => x.Row == seats[0].Row) && seats[^1].Number - seats[0].Number == count - 1;
        var items = seats.Select(x => new BookingSeatDto(
            x.Id, x.Row, x.Number, x.Type, prices.GetValueOrDefault(x.Id))).ToList();

        return GenericResponse<BestSeatsDto>.Ok(new BestSeatsDto(together, items.Sum(x => x.Price), items));
    }

    public Task<GenericResponse<GetBookingDto>> CreateAsync(CreateBookingDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (_currentUser.UserId is not { } userId) return Fail("Аввал ба система дароед", 401);
            if (!await _userGuard.CanBookAsync(userId)) return Fail("Шумо муваққатан брон карда наметавонед", 403);

            await _repository.LockUserShowtimeAsync(userId, dto.ShowtimeId);
            if (await _repository.HasPendingAsync(userId, dto.ShowtimeId))
                return Fail("Шумо барои ин сеанс брони напардохта доред", 409);

            if (dto.RoomId is not null)
            {
                var roomError = await CheckRoomAsync(dto.RoomId.Value, userId, dto.ShowtimeId);
                if (roomError is not null) return Fail(roomError.Value.Message, roomError.Value.Code);
            }

            var booking = new Booking { ShowtimeId = dto.ShowtimeId, UserId = userId, RoomId = dto.RoomId };
            var added = await AddAsync(booking, dto.SeatIds, null);
            if (!added.Success) return Fail(added.Message, added.StatusCode);

            var discounted = await ApplyDiscountsAsync(booking, userId, dto);
            if (!discounted.Success) return Fail(discounted.Message, discounted.StatusCode);

            return await CreatedAsync(booking.Id);
        });

    public Task<GenericResponse<GetBookingDto>> CreateAtCashDeskAsync(CashDeskBookingDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var booking = new Booking { ShowtimeId = dto.ShowtimeId, CashierUserId = _currentUser.UserId };
            var added = await AddAsync(booking, dto.SeatIds, _currentUser.CanManageCinema);
            return added.Success ? await CreatedAsync(booking.Id) : Fail(added.Message, added.StatusCode);
        });

    public async Task<GenericResponse<List<GetBookingDto>>> GetMyAsync()
    {
        if (_currentUser.UserId is not { } userId)
            return GenericResponse<List<GetBookingDto>>.Fail("Аввал ба система дароед", 401);

        var bookings = await _repository.GetMyAsync(userId);
        return GenericResponse<List<GetBookingDto>>.Ok(bookings.Select(ToDto).ToList());
    }

    public async Task<GenericResponse<GetBookingDto>> GetByIdAsync(int id)
    {
        var booking = await _repository.GetByIdAsync(id);
        if (booking is null) return Fail("Брон ёфт нашуд", 404);
        return CanAccess(booking)
            ? GenericResponse<GetBookingDto>.Ok(ToDto(booking))
            : Fail("Ин брони шумо нест", 403);
    }

    public async Task<PagedResponse<GetBookingDto>> GetAllAsync(BookingFilter filter)
    {
        // Корманд фақат бронҳои филиали худро мебинад
        var isSuperAdmin = _currentUser.IsInRole(Roles.SuperAdmin);
        if (!isSuperAdmin && _currentUser.CinemaId is null)
            return PagedResponse<GetBookingDto>.Fail("Шумо ба ягон филиал вобаста нестед", 403);

        var (items, totalCount) = await _repository.GetPagedAsync(filter, isSuperAdmin ? null : _currentUser.CinemaId);
        return PagedResponse<GetBookingDto>.Ok(items.Select(ToDto).ToList(), totalCount, filter);
    }

    public Task<GenericResponse<bool>> CancelAsync(int id) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var booking = await _repository.GetByIdAsync(id);
            if (booking is null) return GenericResponse<bool>.Fail("Брон ёфт нашуд", 404);
            if (!CanAccess(booking)) return GenericResponse<bool>.Fail("Ин брони шумо нест", 403);
            if (!await _repository.TryCancelAsync(id))
                return GenericResponse<bool>.Fail("Фақат брони напардохтаро бекор кардан мумкин", 409);

            await ReturnDiscountsAsync(booking);
            return GenericResponse<bool>.Ok(true, "Брон бекор шуд");
        });

    public Task<List<int>> GetExpiredIdsAsync() => _repository.GetExpiredIdsAsync();

    public Task<GenericResponse<bool>> ExpireAsync(int id) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            // Агар мизоҷ айнан ҳозир пардохта бошад, статус дигар Pending нест ва мо даст намезанем
            if (!await _repository.TryExpireAsync(id)) return GenericResponse<bool>.Fail("Брон аллакай баста аст", 409);

            var booking = (await _repository.GetByIdAsync(id))!;
            await ReturnDiscountsAsync(booking);
            if (booking.UserId is not null) await _userGuard.AddViolationAsync(booking.UserId.Value, id);
            return GenericResponse<bool>.Ok(true, "Вақти брон гузашт");
        });

    // Қисми умумии брони мизоҷ ва касса: сеанс → ҷойҳо → нарх → навиштан
    private async Task<GenericResponse<bool>> AddAsync(Booking booking, List<int> seatIds, Func<int, bool>? canUseCinema)
    {
        await _repository.LockShowtimeAsync(booking.ShowtimeId);
        var showtime = await _repository.GetShowtimeAsync(booking.ShowtimeId);

        var closed = CheckShowtime(showtime);
        if (closed is not null) return GenericResponse<bool>.Fail(closed.Value.Message, closed.Value.Code);
        if (canUseCinema is not null && !canUseCinema(showtime!.Hall.CinemaId))
            return GenericResponse<bool>.Fail("Ин филиали шумо нест", 403);

        var seats = await _repository.GetSeatsAsync(seatIds);
        if (seats.Count != seatIds.Count || seats.Any(x => x.HallId != showtime!.HallId))
            return GenericResponse<bool>.Fail("Ҷой дар ин зал нест");
        if (seats.Any(x => x.IsBroken)) return GenericResponse<bool>.Fail("Курсӣ шикаста аст", 409);

        var prices = await _priceService.GetPricesAsync(booking.ShowtimeId, seatIds);
        if (seatIds.Any(x => !prices.ContainsKey(x))) return GenericResponse<bool>.Fail("Нархи ҷой ёфт нашуд", 409);

        booking.ExpiresAt = DateTime.UtcNow.AddMinutes(HoldMinutes);
        // Тартиби якхелаи ҷойҳо: ду брони якбора якдигарро дар база қулф (deadlock) намекунанд
        booking.Seats = seatIds.Order()
            .Select(x => new BookingSeat { ShowtimeId = booking.ShowtimeId, SeatId = x, Price = prices[x] }).ToList();
        booking.TotalPrice = booking.Seats.Sum(x => x.Price);
        booking.FinalPrice = booking.TotalPrice;

        return await _repository.AddAsync(booking)
            ? GenericResponse<bool>.Ok(true)
            : GenericResponse<bool>.Fail("Ҷой аллакай банд аст", 409);
    }

    private async Task<GenericResponse<bool>> ApplyDiscountsAsync(Booking booking, int userId, CreateBookingDto dto)
    {
        if (!string.IsNullOrWhiteSpace(dto.PromoCode))
        {
            var promo = await _promoCodeService.ApplyAsync(
                dto.PromoCode.Trim(), userId, booking.Id, booking.TotalPrice);
            if (!promo.Success) return GenericResponse<bool>.Fail(promo.Message, promo.StatusCode);

            booking.PromoDiscount = Math.Min(promo.Data, booking.TotalPrice);
            booking.FinalPrice = booking.TotalPrice - booking.PromoDiscount;
            await _repository.SaveAsync();
        }

        if (dto.BonusAmount > 0)
        {
            if (dto.BonusAmount > booking.FinalPrice * MaxBonusShare)
                return GenericResponse<bool>.Fail("Бо бонус то 50%-и нархро пардохтан мумкин");

            var bonus = await _loyaltyService.SpendAsync(userId, booking.Id, dto.BonusAmount);
            if (!bonus.Success) return GenericResponse<bool>.Fail(bonus.Message, bonus.StatusCode);

            booking.BonusUsed = bonus.Data;
            booking.FinalPrice -= booking.BonusUsed;
            await _repository.SaveAsync();
        }

        return GenericResponse<bool>.Ok(true);
    }

    private async Task ReturnDiscountsAsync(Booking booking)
    {
        await _promoCodeService.ReleaseAsync(booking.Id);
        await _loyaltyService.ReturnAsync(booking.Id);
        if (CheckShowtime(booking.Showtime) is null) await _waitlistService.NotifyNextAsync(booking.ShowtimeId);
    }

    private async Task<(string Message, int Code)?> CheckRoomAsync(int roomId, int userId, int showtimeId)
    {
        var room = await _repository.GetRoomAsync(roomId);
        if (room is null) return ("Хона ёфт нашуд", 404);
        if (room.Members.All(x => x.UserId != userId)) return ("Шумо аъзои ин хона нестед", 403);
        if (room.Status != RoomStatus.Booking) return ("Хона ҳоло барои брон кушода нест", 409);
        if (room.SelectedShowtimeId != showtimeId) return ("Хона сеанси дигарро интихоб кардааст", 409);
        return null;
    }

    private static (string Message, int Code)? CheckShowtime(Showtime? showtime)
    {
        if (showtime is null) return ("Сеанс ёфт нашуд", 404);
        if (showtime.Status != ShowtimeStatus.Scheduled) return ("Сеанс бекор шудааст", 409);
        if (showtime.StartsAt <= DateTime.UtcNow) return ("Сеанс аллакай сар шудааст", 409);
        return null;
    }

    // Соҳиби брон ё кассир/роҳбари ҳамон филиал
    private bool CanAccess(Booking booking) =>
        (booking.UserId is not null && booking.UserId == _currentUser.UserId) ||
        (Roles.Desk.Split(',').Any(_currentUser.IsInRole) &&
         _currentUser.CanManageCinema(booking.Showtime.Hall.CinemaId));

    private static SeatState GetState(Seat seat, Dictionary<int, BookingStatus> taken)
    {
        if (taken.TryGetValue(seat.Id, out var status))
            return status == BookingStatus.Pending ? SeatState.Held : SeatState.Sold;
        return seat.IsBroken ? SeatState.Broken : SeatState.Free;
    }

    private async Task<GenericResponse<GetBookingDto>> CreatedAsync(int id) =>
        GenericResponse<GetBookingDto>.Ok(
            ToDto((await _repository.GetByIdAsync(id))!), $"Ҷой {HoldMinutes} дақиқа барои шумо банд аст", 201);

    private static GenericResponse<GetBookingDto> Fail(string message, int statusCode) =>
        GenericResponse<GetBookingDto>.Fail(message, statusCode);

    private static GetBookingDto ToDto(Booking x) => new(
        x.Id, x.ShowtimeId, x.Showtime.Movie.Title, x.Showtime.Hall.Cinema.Name, x.Showtime.Hall.Name,
        x.Showtime.StartsAt, x.UserId, x.CashierUserId, x.RoomId, x.Status, x.ExpiresAt,
        x.TotalPrice, x.PromoDiscount, x.BonusUsed, x.FinalPrice, x.CreatedAt,
        x.Seats.OrderBy(s => s.Seat.Row).ThenBy(s => s.Seat.Number)
            .Select(s => new BookingSeatDto(s.SeatId, s.Seat.Row, s.Seat.Number, s.Seat.Type, s.Price)).ToList());
}

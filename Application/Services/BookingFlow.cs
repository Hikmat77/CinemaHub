using Application.Common;
using Application.Contracts;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

// Шартнома барои модулҳои дигар (пардохт, билет, сеанс)
public class BookingFlow(
    IBookingRepository repository,
    IUnitOfWork unitOfWork,
    IPromoCodeService promoCodeService,
    ILoyaltyService loyaltyService,
    IWaitlistService waitlistService) : IBookingFlow
{
    private readonly IBookingRepository _repository = repository;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;
    private readonly IPromoCodeService _promoCodeService = promoCodeService;
    private readonly ILoyaltyService _loyaltyService = loyaltyService;
    private readonly IWaitlistService _waitlistService = waitlistService;

    public Task<GenericResponse<PaidBooking>> MarkPaidAsync(int bookingId) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var booking = await _repository.GetByIdAsync(bookingId);
            if (booking is null) return GenericResponse<PaidBooking>.Fail("Брон ёфт нашуд", 404);

            await _repository.LockShowtimeAsync(booking.ShowtimeId);
            if (!await _repository.TryMarkPaidAsync(bookingId))
                return GenericResponse<PaidBooking>.Fail(
                    booking.Status == BookingStatus.Paid ? "Брон аллакай пардохт шудааст" : "Вақти брон гузашт", 409);

            return GenericResponse<PaidBooking>.Ok(new PaidBooking(
                bookingId, booking.Showtime.Hall.CinemaId, booking.UserId, booking.FinalPrice));
        });

    public Task<GenericResponse<int>> CreatePaidAsync(
        int userId, int showtimeId, List<int> seatIds, decimal pricePerSeat) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            await _repository.LockShowtimeAsync(showtimeId);
            var showtime = await _repository.GetShowtimeAsync(showtimeId);
            if (showtime is null || showtime.Status != ShowtimeStatus.Scheduled)
                return GenericResponse<int>.Fail("Сеанс ёфт нашуд", 404);

            var seats = await _repository.GetSeatsAsync(seatIds);
            if (seatIds.Count == 0 || seats.Count != seatIds.Count ||
                seats.Any(x => x.HallId != showtime.HallId || x.IsBroken))
                return GenericResponse<int>.Fail("Ҷойҳо нодурустанд");

            var total = pricePerSeat * seatIds.Count;
            var booking = new Booking
            {
                ShowtimeId = showtimeId,
                UserId = userId,
                Status = BookingStatus.Paid,
                TotalPrice = total,
                FinalPrice = total,
                Seats = seatIds.Order()
                    .Select(x => new BookingSeat { ShowtimeId = showtimeId, SeatId = x, Price = pricePerSeat }).ToList()
            };

            return await _repository.AddAsync(booking)
                ? GenericResponse<int>.Ok(booking.Id, "Брон сохта шуд", 201)
                : GenericResponse<int>.Fail("Ҷой аллакай банд аст", 409);
        });

    public async Task ReleaseSeatAsync(int bookingSeatId)
    {
        var showtimeId = await _repository.ReleaseSeatAsync(bookingSeatId);
        if (showtimeId is null) return;

        // Ҳангоми бекор кардани сеанс рӯйхати интизориро хабар додан лозим нест
        var showtime = await _repository.GetShowtimeAsync(showtimeId.Value);
        if (showtime is { Status: ShowtimeStatus.Scheduled } && showtime.StartsAt > DateTime.UtcNow)
            await _waitlistService.NotifyNextAsync(showtimeId.Value);
    }

    public async Task CancelForShowtimeAsync(int showtimeId) =>
        await _unitOfWork.ExecuteAsync(async () =>
        {
            var bookingIds = await _repository.CancelForShowtimeAsync(showtimeId);
            foreach (var id in bookingIds)
            {
                await _promoCodeService.ReleaseAsync(id);
                await _loyaltyService.ReturnAsync(id);
            }
            return GenericResponse<bool>.Ok(true);
        });
}

using Application.Common;

namespace Application.Contracts;

public interface IBookingFlow
{
    Task<GenericResponse<PaidBooking>> MarkPaidAsync(int bookingId);
    Task<GenericResponse<int>> CreatePaidAsync(int userId, int showtimeId, List<int> seatIds, decimal pricePerSeat);
    Task ReleaseSeatAsync(int bookingSeatId);
    Task CancelForShowtimeAsync(int showtimeId);
}

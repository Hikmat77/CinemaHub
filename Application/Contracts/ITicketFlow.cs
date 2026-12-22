namespace Application.Contracts;

public interface ITicketFlow
{
    Task CreateForBookingAsync(int bookingId, int paymentId);
    Task CancelForShowtimeAsync(int showtimeId, string reason);
}

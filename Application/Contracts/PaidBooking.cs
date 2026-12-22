namespace Application.Contracts;

public record PaidBooking(int BookingId, int CinemaId, int? UserId, decimal Amount);

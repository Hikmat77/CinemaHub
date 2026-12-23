namespace Application.DTOs.Payment;

public record BookingToPayDto(
    int Id, int CinemaId, int? UserId, string? Email, string MovieTitle, string CinemaName, string HallName,
    DateTime StartsAt);

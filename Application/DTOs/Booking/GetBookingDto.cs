using Domain.Enums;

namespace Application.DTOs.Booking;

public record GetBookingDto(
    int Id, int ShowtimeId, string MovieTitle, string CinemaName, string HallName, DateTime StartsAt,
    int? UserId, int? CashierUserId, int? RoomId, BookingStatus Status, DateTime? ExpiresAt,
    decimal TotalPrice, decimal PromoDiscount, decimal BonusUsed, decimal FinalPrice,
    DateTime CreatedAt, List<BookingSeatDto> Seats);

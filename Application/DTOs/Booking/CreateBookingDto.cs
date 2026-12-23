namespace Application.DTOs.Booking;

public record CreateBookingDto(
    int ShowtimeId, List<int> SeatIds, int? RoomId = null, string? PromoCode = null, decimal BonusAmount = 0);

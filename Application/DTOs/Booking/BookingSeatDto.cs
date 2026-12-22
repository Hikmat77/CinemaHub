using Domain.Enums;

namespace Application.DTOs.Booking;

public record BookingSeatDto(int SeatId, int Row, int Number, SeatType Type, decimal Price);

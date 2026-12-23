using Domain.Enums;

namespace Application.DTOs.Seat;

public record UpdateSeatDto(SeatType? Type, bool? IsBroken);

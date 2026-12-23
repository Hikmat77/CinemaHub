using Domain.Enums;

namespace Application.DTOs.Seat;

public record GetSeatDto(int Id, int HallId, int Row, int Number, SeatType Type, bool IsBroken);

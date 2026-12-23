using Domain.Enums;

namespace Application.DTOs.Booking;

public record SeatMapDto(
    int ShowtimeId, int HallId, string HallName, int RowsCount, int SeatsPerRow, List<SeatMapItemDto> Seats);

public record SeatMapItemDto(int SeatId, int Row, int Number, SeatType Type, SeatState State, decimal Price);

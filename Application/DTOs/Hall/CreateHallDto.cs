using Domain.Enums;

namespace Application.DTOs.Hall;

public record CreateHallDto(
    int CinemaId, string Name, HallType Type, int RowsCount, int SeatsPerRow, List<int>? VipRows);

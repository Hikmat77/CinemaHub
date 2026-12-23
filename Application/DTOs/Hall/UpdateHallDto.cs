using Domain.Enums;

namespace Application.DTOs.Hall;

public record UpdateHallDto(
    string Name, HallType Type, int RowsCount, int SeatsPerRow, List<int>? VipRows, bool? IsActive = null);

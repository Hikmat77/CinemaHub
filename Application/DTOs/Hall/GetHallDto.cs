using Domain.Enums;

namespace Application.DTOs.Hall;

public record GetHallDto(int Id, int CinemaId, string Name, HallType Type, int RowsCount, int SeatsPerRow, bool IsActive);

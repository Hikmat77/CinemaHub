namespace Application.DTOs.Shift;

public record GetShiftDto(
    int Id,
    int EmployeeId,
    string EmployeeName,
    int CinemaId,
    DateTime StartsAt,
    DateTime EndsAt,
    string? Comment);

namespace Application.DTOs.Shift;

public record CreateShiftDto(int EmployeeId, DateTime StartsAt, DateTime EndsAt, string? Comment);

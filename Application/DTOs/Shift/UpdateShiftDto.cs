namespace Application.DTOs.Shift;

public record UpdateShiftDto(DateTime StartsAt, DateTime EndsAt, string? Comment);

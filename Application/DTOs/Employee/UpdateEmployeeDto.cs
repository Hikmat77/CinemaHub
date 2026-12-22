namespace Application.DTOs.Employee;

public record UpdateEmployeeDto(string FullName, int CinemaId, string Position, DateOnly HiredAt);

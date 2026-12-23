namespace Application.DTOs.Employee;

public record CreateEmployeeDto(
    string FullName,
    string Email,
    string Password,
    string Role,
    int CinemaId,
    string Position,
    DateOnly HiredAt);

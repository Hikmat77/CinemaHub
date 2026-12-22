namespace Application.DTOs.Employee;

public record GetEmployeeDto(
    int Id,
    int UserId,
    string FullName,
    string Email,
    List<string> Roles,
    int CinemaId,
    string CinemaName,
    string Position,
    DateOnly HiredAt,
    bool IsActive);

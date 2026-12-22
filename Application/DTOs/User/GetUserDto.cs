namespace Application.DTOs.User;

public record GetUserDto(
    int Id,
    string FullName,
    string Email,
    DateOnly? BirthDate,
    bool IsActive,
    DateTime? BookingBlockedUntil,
    DateTime CreatedAt,
    List<string> Roles,
    int? CinemaId);

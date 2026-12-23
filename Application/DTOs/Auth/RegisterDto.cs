namespace Application.DTOs.Auth;

public record RegisterDto(string FullName, string Email, string Password, DateOnly? BirthDate);

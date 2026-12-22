namespace Application.DTOs.Auth;

public record GetMeDto(int Id, string FullName, string Email, List<string> Roles, int? CinemaId);

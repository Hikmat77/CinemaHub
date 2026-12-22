namespace Application.DTOs.Auth;

public record LoginResultDto(string AccessToken, DateTime ExpiresAt, string RefreshToken);

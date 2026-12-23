namespace Application.DTOs;

public record CreateReviewDto(int MovieId, int Score, string? Text);
public record UpdateReviewDto(int Score, string? Text);
public record GetReviewDto(int Id, int MovieId, int UserId, string UserName, int Score, string? Text, DateTime CreatedAt);

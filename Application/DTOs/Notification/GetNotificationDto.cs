namespace Application.DTOs.Notification;

public record GetNotificationDto(int Id, string Title, string Body, bool IsRead, DateTime CreatedAt);

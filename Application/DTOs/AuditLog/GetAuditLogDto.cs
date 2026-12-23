namespace Application.DTOs.AuditLog;

public record GetAuditLogDto(
    int Id,
    int? UserId,
    string? UserFullName,
    string Action,
    string EntityName,
    int EntityId,
    string? OldValues,
    string? NewValues,
    DateTime CreatedAt);

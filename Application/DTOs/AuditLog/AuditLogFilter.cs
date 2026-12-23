using Application.Common;

namespace Application.DTOs.AuditLog;

public class AuditLogFilter : PagedFilter
{
    public string? EntityName { get; set; }
    public int? UserId { get; set; }
    public DateOnly? From { get; set; }
    public DateOnly? To { get; set; }
}

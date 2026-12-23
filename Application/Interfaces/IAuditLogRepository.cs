using Application.DTOs.AuditLog;

namespace Application.Interfaces;

public interface IAuditLogRepository
{
    Task<int> CountAsync(AuditLogFilter filter);
    Task<List<GetAuditLogDto>> GetPagedAsync(AuditLogFilter filter);
}

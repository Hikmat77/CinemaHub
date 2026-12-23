using Application.Common;
using Application.DTOs.AuditLog;

namespace Application.Interfaces;

public interface IAuditLogService
{
    Task<PagedResponse<GetAuditLogDto>> GetAllAsync(AuditLogFilter filter);
}

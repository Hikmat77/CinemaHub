using Application.Common;
using Application.DTOs.AuditLog;
using Application.Interfaces;

namespace Application.Services;

public class AuditLogService(IAuditLogRepository repository) : IAuditLogService
{
    private readonly IAuditLogRepository _repository = repository;

    public async Task<PagedResponse<GetAuditLogDto>> GetAllAsync(AuditLogFilter filter)
    {
        var totalCount = await _repository.CountAsync(filter);
        var logs = await _repository.GetPagedAsync(filter);
        return PagedResponse<GetAuditLogDto>.Ok(logs, totalCount, filter);
    }
}

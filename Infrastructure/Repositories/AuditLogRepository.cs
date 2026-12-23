using Application.Common;
using Application.DTOs.AuditLog;
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class AuditLogRepository(AppDbContext context) : IAuditLogRepository
{
    private readonly AppDbContext _context = context;

    public Task<int> CountAsync(AuditLogFilter filter) => Filter(filter).CountAsync();

    public Task<List<GetAuditLogDto>> GetPagedAsync(AuditLogFilter filter) =>
        Filter(filter)
            .OrderByDescending(x => x.Id)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new GetAuditLogDto(
                x.Id,
                x.UserId,
                _context.Users.Where(u => u.Id == x.UserId).Select(u => u.FullName).FirstOrDefault(),
                x.Action,
                x.EntityName,
                x.EntityId,
                x.OldValues,
                x.NewValues,
                x.CreatedAt))
            .ToListAsync();

    private IQueryable<AuditLog> Filter(AuditLogFilter filter)
    {
        var query = _context.AuditLogs.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(filter.EntityName))
        {
            var entityName = filter.EntityName.Trim().ToLower();
            query = query.Where(x => x.EntityName.ToLower() == entityName);
        }

        if (filter.UserId is not null) query = query.Where(x => x.UserId == filter.UserId);

        if (filter.From is not null)
        {
            var from = AppTime.ToUtc(filter.From.Value.ToDateTime(TimeOnly.MinValue));
            query = query.Where(x => x.CreatedAt >= from);
        }

        if (filter.To is not null)
        {
            var to = AppTime.ToUtc(filter.To.Value.ToDateTime(TimeOnly.MaxValue));
            query = query.Where(x => x.CreatedAt <= to);
        }

        return query;
    }
}

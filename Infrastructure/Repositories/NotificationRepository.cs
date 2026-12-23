using Application.Common;
using Application.DTOs.Notification;
using Application.Interfaces;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class NotificationRepository(AppDbContext context) : INotificationRepository
{
    private readonly AppDbContext _context = context;

    public Task<int> CountAsync(int userId) => _context.Notifications.CountAsync(x => x.UserId == userId);

    public Task<List<GetNotificationDto>> GetPagedAsync(int userId, PagedFilter filter) =>
        _context.Notifications
            .Where(x => x.UserId == userId)
            .OrderByDescending(x => x.Id)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new GetNotificationDto(x.Id, x.Title, x.Body, x.IsRead, x.CreatedAt))
            .ToListAsync();

    public Task<int> CountUnreadAsync(int userId) =>
        _context.Notifications.CountAsync(x => x.UserId == userId && !x.IsRead);

    public async Task<bool> MarkReadAsync(int id, int userId)
    {
        var now = DateTime.UtcNow;
        return await _context.Notifications
            .Where(x => x.Id == id && x.UserId == userId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.IsRead, true)
                .SetProperty(x => x.UpdatedAt, now)) > 0;
    }

    public Task<int> MarkAllReadAsync(int userId)
    {
        var now = DateTime.UtcNow;
        return _context.Notifications
            .Where(x => x.UserId == userId && !x.IsRead)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.IsRead, true)
                .SetProperty(x => x.UpdatedAt, now));
    }
}

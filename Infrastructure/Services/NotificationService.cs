using Application.Contracts;
using Domain.Entities;
using Infrastructure.Data;

namespace Infrastructure.Services;

public class NotificationService(AppDbContext context) : INotificationService
{
    private readonly AppDbContext _context = context;

    public async Task SendAsync(int userId, string title, string body)
    {
        _context.Notifications.Add(new Notification { UserId = userId, Title = title, Body = body });
        await _context.SaveChangesAsync();
    }
}

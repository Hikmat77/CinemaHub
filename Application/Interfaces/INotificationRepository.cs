using Application.Common;
using Application.DTOs.Notification;

namespace Application.Interfaces;

public interface INotificationRepository
{
    Task<int> CountAsync(int userId);
    Task<List<GetNotificationDto>> GetPagedAsync(int userId, PagedFilter filter);
    Task<int> CountUnreadAsync(int userId);
    Task<bool> MarkReadAsync(int id, int userId);
    Task<int> MarkAllReadAsync(int userId);
}

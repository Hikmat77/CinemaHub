using Application.Common;
using Application.DTOs.Notification;

namespace Application.Interfaces;

public interface IUserNotificationService
{
    Task<PagedResponse<GetNotificationDto>> GetMyAsync(PagedFilter filter);
    Task<GenericResponse<int>> GetUnreadCountAsync();
    Task<GenericResponse<bool>> MarkReadAsync(int id);
    Task<GenericResponse<int>> MarkAllReadAsync();
}

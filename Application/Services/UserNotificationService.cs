using Application.Common;
using Application.Contracts;
using Application.DTOs.Notification;
using Application.Interfaces;

namespace Application.Services;

public class UserNotificationService(
    INotificationRepository repository,
    ICurrentUser currentUser) : IUserNotificationService
{
    private const string LoginRequired = "Аввал ворид шавед";

    private readonly INotificationRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;

    public async Task<PagedResponse<GetNotificationDto>> GetMyAsync(PagedFilter filter)
    {
        if (_currentUser.UserId is not { } userId)
            return PagedResponse<GetNotificationDto>.Fail(LoginRequired, 401);

        var totalCount = await _repository.CountAsync(userId);
        var notifications = await _repository.GetPagedAsync(userId, filter);
        return PagedResponse<GetNotificationDto>.Ok(notifications, totalCount, filter);
    }

    public async Task<GenericResponse<int>> GetUnreadCountAsync()
    {
        if (_currentUser.UserId is not { } userId) return GenericResponse<int>.Fail(LoginRequired, 401);
        return GenericResponse<int>.Ok(await _repository.CountUnreadAsync(userId));
    }

    public async Task<GenericResponse<bool>> MarkReadAsync(int id)
    {
        if (_currentUser.UserId is not { } userId) return GenericResponse<bool>.Fail(LoginRequired, 401);

        return await _repository.MarkReadAsync(id, userId)
            ? GenericResponse<bool>.Ok(true, "Огоҳинома хонда шуд")
            : GenericResponse<bool>.Fail("Огоҳинома ёфт нашуд", 404);
    }

    public async Task<GenericResponse<int>> MarkAllReadAsync()
    {
        if (_currentUser.UserId is not { } userId) return GenericResponse<int>.Fail(LoginRequired, 401);
        return GenericResponse<int>.Ok(await _repository.MarkAllReadAsync(userId), "Ҳамаи огоҳиномаҳо хонда шуданд");
    }
}

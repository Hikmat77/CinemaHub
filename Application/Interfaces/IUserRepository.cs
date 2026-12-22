using Application.DTOs.User;

namespace Application.Interfaces;

public interface IUserRepository
{
    Task<int> CountAsync(UserFilter filter);
    Task<List<GetUserDto>> GetPagedAsync(UserFilter filter);
    Task<GetUserDto?> GetByIdAsync(int id);
    Task SetActiveAsync(int id, bool isActive);
    Task SetRoleAsync(int id, string role);
    Task UnblockBookingAsync(int id);
}

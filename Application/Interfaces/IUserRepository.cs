using Application.DTOs.User;

namespace Application.Interfaces;

public interface IUserRepository
{
    Task<int> CountAsync(UserFilter filter, bool onlyBranch, int? cinemaId);
    Task<List<GetUserDto>> GetPagedAsync(UserFilter filter, bool onlyBranch, int? cinemaId);
    Task<GetUserDto?> GetByIdAsync(int id);
    Task SetActiveAsync(int id, bool isActive);
    Task SetRoleAsync(int id, string role);
    Task UnblockBookingAsync(int id);
}

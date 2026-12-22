using Application.Common;
using Application.DTOs.User;

namespace Application.Interfaces;

public interface IUserService
{
    Task<PagedResponse<GetUserDto>> GetAllAsync(UserFilter filter);
    Task<GenericResponse<GetUserDto>> GetByIdAsync(int id);
    Task<GenericResponse<List<string>>> GetRolesAsync();
    Task<GenericResponse<bool>> SetActiveAsync(int id, SetActiveDto dto);
    Task<GenericResponse<bool>> SetRoleAsync(int id, SetRoleDto dto);
    Task<GenericResponse<bool>> UnblockBookingAsync(int id);
}

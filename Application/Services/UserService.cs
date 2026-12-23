using Application.Common;
using Application.Contracts;
using Application.DTOs.User;
using Application.Interfaces;
using Domain.Constants;

namespace Application.Services;

public class UserService(
    IUserRepository repository,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork) : IUserService
{
    private readonly IUserRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    private bool IsSuperAdmin => _currentUser.IsInRole(Roles.SuperAdmin);

    public async Task<PagedResponse<GetUserDto>> GetAllAsync(UserFilter filter)
    {
        var totalCount = await _repository.CountAsync(filter, !IsSuperAdmin, _currentUser.CinemaId);
        var users = await _repository.GetPagedAsync(filter, !IsSuperAdmin, _currentUser.CinemaId);
        return PagedResponse<GetUserDto>.Ok(users, totalCount, filter);
    }

    public async Task<GenericResponse<GetUserDto>> GetByIdAsync(int id)
    {
        var user = await _repository.GetByIdAsync(id);
        if (user is null) return GenericResponse<GetUserDto>.Fail("Корбар ёфт нашуд", 404);
        if (!CanSee(user)) return GenericResponse<GetUserDto>.Fail("Шумо ин корбарро дида наметавонед", 403);

        return GenericResponse<GetUserDto>.Ok(user);
    }

    public Task<GenericResponse<List<string>>> GetRolesAsync() =>
        Task.FromResult(GenericResponse<List<string>>.Ok(Roles.All.ToList()));

    public Task<GenericResponse<bool>> SetActiveAsync(int id, SetActiveDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var isActive = dto.IsActive == true;
            if (!isActive && id == _currentUser.UserId)
                return GenericResponse<bool>.Fail("Шумо худатонро баста наметавонед", 409);

            var user = await _repository.GetByIdAsync(id);
            if (user is null) return GenericResponse<bool>.Fail("Корбар ёфт нашуд", 404);
            if (!CanManage(user))
                return GenericResponse<bool>.Fail("Шумо ин корбарро иваз карда наметавонед", 403);

            await _repository.SetActiveAsync(id, isActive);
            return GenericResponse<bool>.Ok(true, isActive ? "Корбар кушода шуд" : "Корбар баста шуд");
        });

    public Task<GenericResponse<bool>> SetRoleAsync(int id, SetRoleDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (id == _currentUser.UserId)
                return GenericResponse<bool>.Fail("Шумо нақши худро иваз карда наметавонед", 409);
            if (!IsSuperAdmin && IsAdminRole(dto.Role))
                return GenericResponse<bool>.Fail("Шумо ин нақшро дода наметавонед", 403);

            var user = await _repository.GetByIdAsync(id);
            if (user is null) return GenericResponse<bool>.Fail("Корбар ёфт нашуд", 404);
            if (!CanManage(user))
                return GenericResponse<bool>.Fail("Шумо ин корбарро иваз карда наметавонед", 403);

            if (user.CinemaId is null && Roles.Employees.Contains(dto.Role))
                return GenericResponse<bool>.Fail("Ин корбар корманд нест. Аввал кормандро созед", 409);
            if (user.CinemaId is not null && dto.Role == Roles.Customer)
                return GenericResponse<bool>.Fail("Ба корманд нақши мизоҷ дода намешавад", 409);

            await _repository.SetRoleAsync(id, dto.Role);
            return GenericResponse<bool>.Ok(true, "Нақш иваз шуд");
        });

    public Task<GenericResponse<bool>> UnblockBookingAsync(int id) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var user = await _repository.GetByIdAsync(id);
            if (user is null) return GenericResponse<bool>.Fail("Корбар ёфт нашуд", 404);
            if (!CanManage(user))
                return GenericResponse<bool>.Fail("Шумо ин корбарро иваз карда наметавонед", 403);

            await _repository.UnblockBookingAsync(id);
            return GenericResponse<bool>.Ok(true, "Брон барои корбар кушода шуд");
        });

    private bool CanSee(GetUserDto user) =>
        IsSuperAdmin ||
        (user.CinemaId is null
            ? user.Roles.Contains(Roles.Customer)
            : _currentUser.CanManageCinema(user.CinemaId.Value));

    private bool CanManage(GetUserDto user) =>
        IsSuperAdmin || (CanSee(user) && !user.Roles.Any(IsAdminRole));

    private static bool IsAdminRole(string role) => role == Roles.Admin || role == Roles.SuperAdmin;
}

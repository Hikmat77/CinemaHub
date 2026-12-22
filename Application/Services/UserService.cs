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

    public async Task<PagedResponse<GetUserDto>> GetAllAsync(UserFilter filter)
    {
        var totalCount = await _repository.CountAsync(filter);
        var users = await _repository.GetPagedAsync(filter);
        return PagedResponse<GetUserDto>.Ok(users, totalCount, filter);
    }

    public async Task<GenericResponse<GetUserDto>> GetByIdAsync(int id)
    {
        var user = await _repository.GetByIdAsync(id);
        return user is null
            ? GenericResponse<GetUserDto>.Fail("Корбар ёфт нашуд", 404)
            : GenericResponse<GetUserDto>.Ok(user);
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
            if (!CanManage(user.Roles))
                return GenericResponse<bool>.Fail("Шумо ин корбарро иваз карда наметавонед", 403);

            await _repository.SetActiveAsync(id, isActive);
            return GenericResponse<bool>.Ok(true, isActive ? "Корбар кушода шуд" : "Корбар баста шуд");
        });

    public Task<GenericResponse<bool>> SetRoleAsync(int id, SetRoleDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (id == _currentUser.UserId)
                return GenericResponse<bool>.Fail("Шумо нақши худро иваз карда наметавонед", 409);
            if (!CanManage([dto.Role]))
                return GenericResponse<bool>.Fail("Шумо ин нақшро дода наметавонед", 403);

            var user = await _repository.GetByIdAsync(id);
            if (user is null) return GenericResponse<bool>.Fail("Корбар ёфт нашуд", 404);
            if (!CanManage(user.Roles))
                return GenericResponse<bool>.Fail("Шумо ин корбарро иваз карда наметавонед", 403);

            await _repository.SetRoleAsync(id, dto.Role);
            return GenericResponse<bool>.Ok(true, "Нақш иваз шуд");
        });

    public async Task<GenericResponse<bool>> UnblockBookingAsync(int id)
    {
        var user = await _repository.GetByIdAsync(id);
        if (user is null) return GenericResponse<bool>.Fail("Корбар ёфт нашуд", 404);
        if (!CanManage(user.Roles))
            return GenericResponse<bool>.Fail("Шумо ин корбарро иваз карда наметавонед", 403);

        await _repository.UnblockBookingAsync(id);
        return GenericResponse<bool>.Ok(true, "Брон барои корбар кушода шуд");
    }

    private bool CanManage(List<string> roles) =>
        _currentUser.IsInRole(Roles.SuperAdmin) ||
        !roles.Any(x => x == Roles.Admin || x == Roles.SuperAdmin);
}

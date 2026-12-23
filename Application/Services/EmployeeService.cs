using Application.Common;
using Application.Contracts;
using Application.DTOs.Employee;
using Application.Interfaces;
using Domain.Constants;
using Domain.Entities;

namespace Application.Services;

public class EmployeeService(
    IEmployeeRepository repository,
    IUserRepository userRepository,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork) : IEmployeeService
{
    private readonly IEmployeeRepository _repository = repository;
    private readonly IUserRepository _userRepository = userRepository;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    private bool IsSuperAdmin => _currentUser.IsInRole(Roles.SuperAdmin);

    public async Task<PagedResponse<GetEmployeeDto>> GetAllAsync(EmployeeFilter filter)
    {
        if (!IsSuperAdmin)
        {
            filter.CinemaId ??= _currentUser.CinemaId;
            if (filter.CinemaId is null || !_currentUser.CanManageCinema(filter.CinemaId.Value))
                return PagedResponse<GetEmployeeDto>.Fail("Ин филиали шумо нест", 403);
        }

        var totalCount = await _repository.CountAsync(filter);
        var employees = await _repository.GetPagedAsync(filter);
        return PagedResponse<GetEmployeeDto>.Ok(employees, totalCount, filter);
    }

    public async Task<GenericResponse<GetEmployeeDto>> GetByIdAsync(int id)
    {
        var employee = await _repository.GetByIdAsync(id);
        if (employee is null) return GenericResponse<GetEmployeeDto>.Fail("Корманд ёфт нашуд", 404);
        if (!_currentUser.CanManageCinema(employee.CinemaId))
            return GenericResponse<GetEmployeeDto>.Fail("Ин корманди филиали шумо нест", 403);

        return GenericResponse<GetEmployeeDto>.Ok(employee);
    }

    public Task<GenericResponse<GetEmployeeDto>> CreateAsync(CreateEmployeeDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (!_currentUser.CanManageCinema(dto.CinemaId))
                return GenericResponse<GetEmployeeDto>.Fail("Ин филиали шумо нест", 403);
            if (dto.Role == Roles.Admin && !IsSuperAdmin)
                return GenericResponse<GetEmployeeDto>.Fail("Admin-ро фақат SuperAdmin месозад", 403);
            if (!await _repository.CinemaExistsAsync(dto.CinemaId))
                return GenericResponse<GetEmployeeDto>.Fail("Кинотеатр ёфт нашуд", 404);
            if (!await _repository.CinemaIsActiveAsync(dto.CinemaId))
                return GenericResponse<GetEmployeeDto>.Fail("Кинотеатр ғайрифаъол аст", 409);

            var email = dto.Email.Trim();
            if (await _repository.EmailExistsAsync(email))
                return GenericResponse<GetEmployeeDto>.Fail("Чунин email аллакай ҳаст", 409);

            var user = new AppUser { UserName = email, Email = email, FullName = dto.FullName.Trim() };
            if (!await _repository.CreateUserAsync(user, dto.Password, dto.Role))
                return GenericResponse<GetEmployeeDto>.Fail("Email ё парол нодуруст аст");

            var employee = new Employee
            {
                UserId = user.Id,
                CinemaId = dto.CinemaId,
                Position = dto.Position.Trim(),
                HiredAt = dto.HiredAt
            };
            await _repository.AddAsync(employee);

            var created = await _repository.GetByIdAsync(employee.Id);
            return GenericResponse<GetEmployeeDto>.Ok(created!, "Корманд сохта шуд", 201);
        });

    public Task<GenericResponse<GetEmployeeDto>> UpdateAsync(int id, UpdateEmployeeDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var employee = await _repository.GetByIdAsync(id);
            if (employee is null) return GenericResponse<GetEmployeeDto>.Fail("Корманд ёфт нашуд", 404);
            if (!CanManage(employee))
                return GenericResponse<GetEmployeeDto>.Fail("Шумо ин кормандро иваз карда наметавонед", 403);

            if (dto.CinemaId != employee.CinemaId)
            {
                if (!IsSuperAdmin)
                    return GenericResponse<GetEmployeeDto>.Fail("Филиали кормандро фақат SuperAdmin иваз мекунад", 403);
                if (!await _repository.CinemaExistsAsync(dto.CinemaId))
                    return GenericResponse<GetEmployeeDto>.Fail("Кинотеатр ёфт нашуд", 404);
                if (!await _repository.CinemaIsActiveAsync(dto.CinemaId))
                    return GenericResponse<GetEmployeeDto>.Fail("Кинотеатр ғайрифаъол аст", 409);
            }

            await _repository.UpdateAsync(id, dto);

            var updated = await _repository.GetByIdAsync(id);
            return GenericResponse<GetEmployeeDto>.Ok(updated!, "Корманд иваз шуд");
        });

    public Task<GenericResponse<bool>> DeleteAsync(int id) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var employee = await _repository.GetByIdAsync(id);
            if (employee is null) return GenericResponse<bool>.Fail("Корманд ёфт нашуд", 404);
            if (employee.UserId == _currentUser.UserId)
                return GenericResponse<bool>.Fail("Шумо худатонро нест карда наметавонед", 409);
            if (!CanManage(employee))
                return GenericResponse<bool>.Fail("Шумо ин кормандро нест карда наметавонед", 403);

            await _repository.LockAsync(id);
            if (await _repository.HasFutureShiftsAsync(id))
                return GenericResponse<bool>.Fail(
                    "Корманд сменаи оянда дорад, аввал онро нест кунед", 409);

            await _userRepository.SetActiveAsync(employee.UserId, false);
            return GenericResponse<bool>.Ok(true, "Корманд нест шуд");
        });

    private bool CanManage(GetEmployeeDto employee) =>
        IsSuperAdmin ||
        (_currentUser.CanManageCinema(employee.CinemaId) &&
         !employee.Roles.Any(x => x == Roles.Admin || x == Roles.SuperAdmin));
}

using Application.Common;
using Application.Contracts;
using Application.DTOs.Shift;
using Application.Interfaces;
using Domain.Constants;
using Domain.Entities;

namespace Application.Services;

public class ShiftService(
    IShiftRepository repository,
    IEmployeeRepository employeeRepository,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork) : IShiftService
{
    private readonly IShiftRepository _repository = repository;
    private readonly IEmployeeRepository _employeeRepository = employeeRepository;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    private bool IsSuperAdmin => _currentUser.IsInRole(Roles.SuperAdmin);

    private bool IsManager =>
        IsSuperAdmin || _currentUser.IsInRole(Roles.Admin) || _currentUser.IsInRole(Roles.Manager);

    public async Task<PagedResponse<GetShiftDto>> GetAllAsync(ShiftFilter filter)
    {
        int? cinemaId = null;

        if (!IsManager)
        {
            var ownId = await _repository.GetEmployeeIdByUserIdAsync(_currentUser.UserId!.Value);
            filter.EmployeeId ??= ownId;
            if (ownId is null || filter.EmployeeId != ownId)
                return PagedResponse<GetShiftDto>.Fail("Шумо танҳо сменаҳои худро дида метавонед", 403);
        }
        else
        {
            if (!IsSuperAdmin)
            {
                cinemaId = _currentUser.CinemaId;
                if (cinemaId is null) return PagedResponse<GetShiftDto>.Fail("Ин филиали шумо нест", 403);
            }

            if (filter.EmployeeId is not null)
            {
                var employee = await _employeeRepository.GetByIdAsync(filter.EmployeeId.Value);
                if (employee is null) return PagedResponse<GetShiftDto>.Fail("Корманд ёфт нашуд", 404);
                if (!_currentUser.CanManageCinema(employee.CinemaId))
                    return PagedResponse<GetShiftDto>.Fail("Ин корманди филиали шумо нест", 403);
            }
        }

        var totalCount = await _repository.CountAsync(filter, cinemaId);
        var shifts = await _repository.GetPagedAsync(filter, cinemaId);
        return PagedResponse<GetShiftDto>.Ok(shifts, totalCount, filter);
    }

    public Task<GenericResponse<GetShiftDto>> CreateAsync(CreateShiftDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            await _repository.LockEmployeeAsync(dto.EmployeeId);

            var startsAt = dto.StartsAt.ToUniversalTime();
            var endsAt = dto.EndsAt.ToUniversalTime();
            var error = await CheckAsync(dto.EmployeeId, startsAt, endsAt, 0);
            if (error is not null) return error;

            var shift = new Shift
            {
                EmployeeId = dto.EmployeeId,
                StartsAt = startsAt,
                EndsAt = endsAt,
                Comment = dto.Comment?.Trim()
            };
            await _repository.AddAsync(shift);

            var created = await _repository.GetDtoByIdAsync(shift.Id);
            return GenericResponse<GetShiftDto>.Ok(created!, "Смена сохта шуд", 201);
        });

    public Task<GenericResponse<GetShiftDto>> UpdateAsync(int id, UpdateShiftDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var employeeId = await _repository.GetEmployeeIdAsync(id);
            if (employeeId is null) return GenericResponse<GetShiftDto>.Fail("Смена ёфт нашуд", 404);
            await _repository.LockEmployeeAsync(employeeId.Value);

            var shift = await _repository.GetByIdAsync(id);
            if (shift is null) return GenericResponse<GetShiftDto>.Fail("Смена ёфт нашуд", 404);
            var employee = await _employeeRepository.GetByIdAsync(shift.EmployeeId);
            if (!_currentUser.CanManageCinema(employee!.CinemaId))
                return GenericResponse<GetShiftDto>.Fail("Ин корманди филиали шумо нест", 403);
            if (shift.StartsAt <= DateTime.UtcNow)
                return GenericResponse<GetShiftDto>.Fail("Смена аллакай сар шудааст, иваз карда намешавад", 409);

            var startsAt = dto.StartsAt.ToUniversalTime();
            var endsAt = dto.EndsAt.ToUniversalTime();
            var error = await CheckAsync(shift.EmployeeId, startsAt, endsAt, id);
            if (error is not null) return error;

            shift.StartsAt = startsAt;
            shift.EndsAt = endsAt;
            shift.Comment = dto.Comment?.Trim();
            await _repository.SaveAsync();

            var updated = await _repository.GetDtoByIdAsync(id);
            return GenericResponse<GetShiftDto>.Ok(updated!, "Смена иваз шуд");
        });

    public Task<GenericResponse<bool>> DeleteAsync(int id) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var employeeId = await _repository.GetEmployeeIdAsync(id);
            if (employeeId is null) return GenericResponse<bool>.Fail("Смена ёфт нашуд", 404);
            await _repository.LockEmployeeAsync(employeeId.Value);

            var shift = await _repository.GetByIdAsync(id);
            if (shift is null) return GenericResponse<bool>.Fail("Смена ёфт нашуд", 404);
            var employee = await _employeeRepository.GetByIdAsync(shift.EmployeeId);
            if (!_currentUser.CanManageCinema(employee!.CinemaId))
                return GenericResponse<bool>.Fail("Ин корманди филиали шумо нест", 403);
            if (shift.StartsAt <= DateTime.UtcNow)
                return GenericResponse<bool>.Fail("Смена аллакай сар шудааст, нест карда намешавад", 409);

            await _repository.DeleteAsync(shift);
            return GenericResponse<bool>.Ok(true, "Смена нест шуд");
        });

    private async Task<GenericResponse<GetShiftDto>?> CheckAsync(
        int employeeId, DateTime startsAt, DateTime endsAt, int exceptId)
    {
        var employee = await _employeeRepository.GetByIdAsync(employeeId);
        if (employee is null) return GenericResponse<GetShiftDto>.Fail("Корманд ёфт нашуд", 404);
        if (!_currentUser.CanManageCinema(employee.CinemaId))
            return GenericResponse<GetShiftDto>.Fail("Ин корманди филиали шумо нест", 403);
        if (!employee.IsActive) return GenericResponse<GetShiftDto>.Fail("Корманд ғайрифаъол аст", 409);
        if (startsAt <= DateTime.UtcNow)
            return GenericResponse<GetShiftDto>.Fail("Сменаро дар гузашта сохтан намешавад");
        if (await _repository.OverlapsAsync(employeeId, startsAt, endsAt, exceptId))
            return GenericResponse<GetShiftDto>.Fail("Корманд дар ин вақт смена дорад", 409);

        return null;
    }
}

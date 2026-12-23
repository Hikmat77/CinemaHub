using Application.DTOs.Shift;
using Domain.Entities;

namespace Application.Interfaces;

public interface IShiftRepository
{
    Task<int> CountAsync(ShiftFilter filter, int? cinemaId);
    Task<List<GetShiftDto>> GetPagedAsync(ShiftFilter filter, int? cinemaId);
    Task<GetShiftDto?> GetDtoByIdAsync(int id);
    Task<Shift?> GetByIdAsync(int id);
    Task<int?> GetEmployeeIdAsync(int shiftId);
    Task<int?> GetEmployeeIdByUserIdAsync(int userId);
    Task LockEmployeeAsync(int employeeId);
    Task<bool> OverlapsAsync(int employeeId, DateTime startsAt, DateTime endsAt, int exceptId);
    Task AddAsync(Shift shift);
    Task SaveAsync();
    Task DeleteAsync(Shift shift);
}

using Application.DTOs.Employee;
using Domain.Entities;

namespace Application.Interfaces;

public interface IEmployeeRepository
{
    Task<int> CountAsync(EmployeeFilter filter);
    Task<List<GetEmployeeDto>> GetPagedAsync(EmployeeFilter filter);
    Task<GetEmployeeDto?> GetByIdAsync(int id);
    Task<bool> EmailExistsAsync(string email);
    Task<bool> CinemaExistsAsync(int cinemaId);
    Task<bool> CinemaIsActiveAsync(int cinemaId);
    Task<bool> CreateUserAsync(AppUser user, string password, string role);
    Task AddAsync(Employee employee);
    Task UpdateAsync(int id, UpdateEmployeeDto dto);
    Task LockAsync(int id);
    Task<bool> HasFutureShiftsAsync(int id);
}

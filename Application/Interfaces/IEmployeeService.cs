using Application.Common;
using Application.DTOs.Employee;

namespace Application.Interfaces;

public interface IEmployeeService
{
    Task<PagedResponse<GetEmployeeDto>> GetAllAsync(EmployeeFilter filter);
    Task<GenericResponse<GetEmployeeDto>> GetByIdAsync(int id);
    Task<GenericResponse<GetEmployeeDto>> CreateAsync(CreateEmployeeDto dto);
    Task<GenericResponse<GetEmployeeDto>> UpdateAsync(int id, UpdateEmployeeDto dto);
    Task<GenericResponse<bool>> DeleteAsync(int id);
}

using Application.Common;
using Application.DTOs.Shift;

namespace Application.Interfaces;

public interface IShiftService
{
    Task<PagedResponse<GetShiftDto>> GetAllAsync(ShiftFilter filter);
    Task<GenericResponse<GetShiftDto>> CreateAsync(CreateShiftDto dto);
    Task<GenericResponse<GetShiftDto>> UpdateAsync(int id, UpdateShiftDto dto);
    Task<GenericResponse<bool>> DeleteAsync(int id);
}

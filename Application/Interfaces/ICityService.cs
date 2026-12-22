using Application.Common;
using Application.DTOs.City;

namespace Application.Interfaces;

public interface ICityService
{
    Task<GenericResponse<List<GetCityDto>>> GetAllAsync();
    Task<GenericResponse<GetCityDto>> GetByIdAsync(int id);
    Task<GenericResponse<GetCityDto>> CreateAsync(SaveCityDto dto);
    Task<GenericResponse<GetCityDto>> UpdateAsync(int id, SaveCityDto dto);
    Task<GenericResponse<bool>> DeleteAsync(int id);
}

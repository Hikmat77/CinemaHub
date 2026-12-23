using Application.Common;
using Application.DTOs;

namespace Application.Interfaces;

public interface IGenreService
{
    Task<GenericResponse<List<GetGenreDto>>> GetAllAsync();
    Task<GenericResponse<GetGenreDto>> CreateAsync(SaveGenreDto dto);
    Task<GenericResponse<GetGenreDto>> UpdateAsync(int id, SaveGenreDto dto);
    Task<GenericResponse<bool>> DeleteAsync(int id);
}

using Application.Common;
using Application.DTOs;

namespace Application.Interfaces;

public interface IMovieService
{
    Task<PagedResponse<GetMovieDto>> GetPagedAsync(MovieFilter filter);
    Task<GenericResponse<GetMovieDto>> GetByIdAsync(int id);
    Task<GenericResponse<GetMovieDto>> CreateAsync(SaveMovieDto dto);
    Task<GenericResponse<GetMovieDto>> UpdateAsync(int id, SaveMovieDto dto);
    Task<GenericResponse<GetMovieDto>> SetStatusAsync(int id, SetMovieStatusDto dto);
    Task<GenericResponse<bool>> DeleteAsync(int id);
}

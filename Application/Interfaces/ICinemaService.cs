using Application.Common;
using Application.DTOs;

namespace Application.Interfaces;

public interface ICinemaService
{
    Task<GenericResponse<List<GetCinemaDto>>> GetAllAsync(int? cityId);
    Task<GenericResponse<GetCinemaDto>> GetByIdAsync(int id);
    Task<GenericResponse<GetCinemaDto>> CreateAsync(SaveCinemaDto dto);
    Task<GenericResponse<GetCinemaDto>> UpdateAsync(int id, SaveCinemaDto dto);
    Task<GenericResponse<GetCinemaDto>> SetActiveAsync(int id, SetCinemaActiveDto dto);
}

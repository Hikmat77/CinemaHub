using Application.Common;
using Application.DTOs.Hall;
using Application.DTOs.Seat;

namespace Application.Interfaces;

public interface IHallService
{
    Task<GenericResponse<List<GetHallDto>>> GetByCinemaAsync(int cinemaId);
    Task<GenericResponse<GetHallDto>> GetByIdAsync(int id);
    Task<GenericResponse<GetHallDto>> CreateAsync(CreateHallDto dto);
    Task<GenericResponse<GetHallDto>> UpdateAsync(int id, UpdateHallDto dto);
    Task<GenericResponse<bool>> DeleteAsync(int id);
    Task<GenericResponse<List<GetSeatDto>>> GetSeatsAsync(int hallId);
    Task<GenericResponse<GetSeatDto>> UpdateSeatAsync(int id, UpdateSeatDto dto);
}

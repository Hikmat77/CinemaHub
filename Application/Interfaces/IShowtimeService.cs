using Application.Common;
using Application.DTOs.Showtime;

namespace Application.Interfaces;

public interface IShowtimeService
{
    Task<PagedResponse<GetShowtimeDto>> GetAllAsync(ShowtimeFilter filter);
    Task<GenericResponse<GetShowtimeDto>> GetByIdAsync(int id);
    Task<GenericResponse<GetShowtimeDto>> CreateAsync(SaveShowtimeDto dto);
    Task<GenericResponse<GetShowtimeDto>> UpdateAsync(int id, SaveShowtimeDto dto);
    Task<GenericResponse<GetShowtimeDto>> CancelAsync(int id, CancelShowtimeDto dto);
    Task<int> ApplySmartDiscountAsync();
}

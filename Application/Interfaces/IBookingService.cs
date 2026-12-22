using Application.Common;
using Application.DTOs.Booking;

namespace Application.Interfaces;

public interface IBookingService
{
    Task<GenericResponse<SeatMapDto>> GetSeatMapAsync(int showtimeId);
    Task<GenericResponse<BestSeatsDto>> GetBestSeatsAsync(int showtimeId, int count);
    Task<GenericResponse<GetBookingDto>> CreateAsync(CreateBookingDto dto);
    Task<GenericResponse<GetBookingDto>> CreateAtCashDeskAsync(CashDeskBookingDto dto);
    Task<GenericResponse<List<GetBookingDto>>> GetMyAsync();
    Task<GenericResponse<GetBookingDto>> GetByIdAsync(int id);
    Task<PagedResponse<GetBookingDto>> GetAllAsync(BookingFilter filter);
    Task<GenericResponse<bool>> CancelAsync(int id);

    // Барои ExpireBookingsWorker
    Task<List<int>> GetExpiredIdsAsync();
    Task<GenericResponse<bool>> ExpireAsync(int id);
}

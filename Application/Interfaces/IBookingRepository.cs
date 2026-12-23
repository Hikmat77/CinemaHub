using Application.DTOs.Booking;
using Domain.Entities;
using Domain.Enums;

namespace Application.Interfaces;

public interface IBookingRepository
{
    Task<Showtime?> GetShowtimeAsync(int showtimeId);
    Task<List<Seat>> GetHallSeatsAsync(int hallId);
    Task<List<Seat>> GetSeatsAsync(List<int> seatIds);
    Task<Dictionary<int, BookingStatus>> GetTakenSeatsAsync(int showtimeId);

    Task LockShowtimeAsync(int showtimeId);
    Task LockUserShowtimeAsync(int userId, int showtimeId);
    Task<bool> HasPendingAsync(int userId, int showtimeId);
    Task<Room?> GetRoomAsync(int roomId);

    Task<bool> AddAsync(Booking booking);
    Task SaveAsync();

    Task<Booking?> GetByIdAsync(int id);
    Task<List<Booking>> GetMyAsync(int userId);
    Task<(List<Booking> Items, int TotalCount)> GetPagedAsync(BookingFilter filter, int? cinemaId);

    Task<bool> TryMarkPaidAsync(int id);
    Task<bool> TryCancelAsync(int id);
    Task<bool> TryExpireAsync(int id);
    Task<List<int>> GetExpiredIdsAsync();
    Task<int?> ReleaseSeatAsync(int bookingSeatId);
    Task<List<int>> CancelForShowtimeAsync(int showtimeId);
}

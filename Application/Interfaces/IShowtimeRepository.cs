using Application.DTOs.Showtime;
using Domain.Entities;

namespace Application.Interfaces;

public interface IShowtimeRepository
{
    Task<int> CountAsync(ShowtimeFilter filter);
    Task<List<GetShowtimeDto>> GetPagedAsync(ShowtimeFilter filter);
    Task<GetShowtimeDto?> GetByIdAsync(int id);
    Task<int?> GetCinemaIdAsync(int showtimeId);
    Task<Movie?> GetMovieAsync(int movieId);
    Task<Hall?> LockHallAsync(int hallId);
    Task<Showtime?> LockAsync(int id);
    Task<bool> HallIsBusyAsync(int hallId, DateTime startsAt, DateTime endsAt, int exceptId);
    Task<bool> HasTakenSeatsAsync(int showtimeId);
    Task<List<Showtime>> GetForDiscountAsync(DateTime startsBefore, int maxFilledPercent, int discountPercent);
    Task AddAsync(Showtime showtime);
    Task SaveAsync();
}

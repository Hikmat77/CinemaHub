using Application.Common;
using Application.DTOs.Showtime;
using Application.Interfaces;
using Application.Services;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class ShowtimeRepository(AppDbContext context) : IShowtimeRepository
{
    private readonly AppDbContext _context = context;

    public Task<int> CountAsync(ShowtimeFilter filter) => Filter(filter).CountAsync();

    public Task<List<GetShowtimeDto>> GetPagedAsync(ShowtimeFilter filter) =>
        ToDto(Filter(filter)
                .OrderBy(x => x.StartsAt).ThenBy(x => x.Id)
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize))
            .ToListAsync();

    public Task<GetShowtimeDto?> GetByIdAsync(int id) =>
        ToDto(_context.Showtimes.AsNoTracking().Where(x => x.Id == id)).FirstOrDefaultAsync();

    public Task<int?> GetCinemaIdAsync(int showtimeId) =>
        _context.Showtimes.Where(x => x.Id == showtimeId).Select(x => (int?)x.Hall.CinemaId).FirstOrDefaultAsync();

    public Task<Movie?> GetMovieAsync(int movieId) =>
        _context.Movies.AsNoTracking().FirstOrDefaultAsync(x => x.Id == movieId);

    public async Task<Hall?> LockHallAsync(int hallId)
    {
        await _context.Database.ExecuteSqlAsync($"""SELECT 1 FROM "Halls" WHERE "Id" = {hallId} FOR UPDATE""");
        return await _context.Halls.AsNoTracking().Include(x => x.Cinema).FirstOrDefaultAsync(x => x.Id == hallId);
    }

    public async Task<Showtime?> LockAsync(int id)
    {
        await _context.Database.ExecuteSqlAsync($"""SELECT 1 FROM "Showtimes" WHERE "Id" = {id} FOR UPDATE""");
        return await _context.Showtimes.FirstOrDefaultAsync(x => x.Id == id);
    }

    public async Task<bool> HallIsBusyAsync(int hallId, DateTime startsAt, DateTime endsAt, int exceptId) =>
        await _context.Showtimes.AnyAsync(x =>
            x.HallId == hallId && x.Id != exceptId && x.Status == ShowtimeStatus.Scheduled &&
            x.StartsAt < endsAt && x.EndsAt > startsAt)
        || await _context.ScreeningRequests.AnyAsync(x =>
            x.HallId == hallId && x.Status == ScreeningStatus.Collecting &&
            x.StartsAt < endsAt &&
            x.StartsAt.AddMinutes(x.Movie.DurationMinutes + ShowtimeRules.CleaningMinutes) > startsAt);

    public Task<bool> HasTakenSeatsAsync(int showtimeId) =>
        _context.BookingSeats.AnyAsync(x => x.ShowtimeId == showtimeId && x.IsActive);

    public Task<List<Showtime>> GetForDiscountAsync(DateTime startsBefore, int maxFilledPercent, int discountPercent) =>
        _context.Showtimes
            .Where(x => x.Status == ShowtimeStatus.Scheduled && x.DiscountPercent < discountPercent &&
                x.StartsAt > DateTime.UtcNow && x.StartsAt < startsBefore &&
                _context.BookingSeats.Count(b => b.ShowtimeId == x.Id && b.IsActive) * 100 <
                _context.Seats.Count(s => s.HallId == x.HallId && !s.IsBroken) * maxFilledPercent)
            .ToListAsync();

    public async Task AddAsync(Showtime showtime)
    {
        _context.Showtimes.Add(showtime);
        await _context.SaveChangesAsync();
    }

    public Task SaveAsync() => _context.SaveChangesAsync();

    private IQueryable<Showtime> Filter(ShowtimeFilter filter)
    {
        var query = _context.Showtimes.AsNoTracking().Where(x => x.Status == ShowtimeStatus.Scheduled);
        if (filter.CinemaId is not null) query = query.Where(x => x.Hall.CinemaId == filter.CinemaId);
        if (filter.MovieId is not null) query = query.Where(x => x.MovieId == filter.MovieId);

        if (filter.Date is null)
        {
            var now = DateTime.UtcNow;
            return query.Where(x => x.EndsAt > now);
        }

        var from = AppTime.ToUtc(filter.Date.Value.ToDateTime(TimeOnly.MinValue));
        var to = from.AddDays(1);
        return query.Where(x => x.StartsAt >= from && x.StartsAt < to);
    }

    private static IQueryable<GetShowtimeDto> ToDto(IQueryable<Showtime> query) =>
        query.Select(x => new GetShowtimeDto(
            x.Id,
            x.MovieId,
            x.Movie.Title,
            x.Hall.CinemaId,
            x.Hall.Cinema.Name,
            x.HallId,
            x.Hall.Name,
            x.Hall.Type,
            x.StartsAt,
            x.EndsAt,
            x.BasePrice,
            x.DiscountPercent,
            x.Status));
}

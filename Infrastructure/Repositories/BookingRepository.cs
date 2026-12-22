using Application.DTOs.Booking;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Infrastructure.Repositories;

public class BookingRepository(AppDbContext context) : IBookingRepository
{
    private readonly AppDbContext _context = context;

    public Task<Showtime?> GetShowtimeAsync(int showtimeId) =>
        _context.Showtimes.AsNoTracking().Include(x => x.Hall).FirstOrDefaultAsync(x => x.Id == showtimeId);

    public Task<List<Seat>> GetHallSeatsAsync(int hallId) =>
        _context.Seats.AsNoTracking().Where(x => x.HallId == hallId)
            .OrderBy(x => x.Row).ThenBy(x => x.Number).ToListAsync();

    public Task<List<Seat>> GetSeatsAsync(List<int> seatIds) =>
        _context.Seats.AsNoTracking().Where(x => seatIds.Contains(x.Id)).ToListAsync();

    public Task<Dictionary<int, BookingStatus>> GetTakenSeatsAsync(int showtimeId) =>
        _context.BookingSeats.Where(x => x.ShowtimeId == showtimeId && x.IsActive)
            .Select(x => new { x.SeatId, x.Booking.Status })
            .ToDictionaryAsync(x => x.SeatId, x => x.Status);

    // То охири transaction сеансро касе бекор карда наметавонад, вале бронҳои дигар якбора мераванд
    public Task LockShowtimeAsync(int showtimeId) =>
        _context.Database.ExecuteSqlAsync($"SELECT 1 FROM \"Showtimes\" WHERE \"Id\" = {showtimeId} FOR SHARE");

    // Ду дархости якбораи ҳамон корбар навбат мепоянд, вагарна ҳарду «Pending нест» мебинанд
    public Task LockUserShowtimeAsync(int userId, int showtimeId) =>
        _context.Database.ExecuteSqlAsync($"SELECT pg_advisory_xact_lock({showtimeId}, {userId})");

    public Task<bool> HasPendingAsync(int userId, int showtimeId) =>
        _context.Bookings.AnyAsync(x => x.UserId == userId && x.ShowtimeId == showtimeId &&
            x.Status == BookingStatus.Pending && x.ExpiresAt > DateTime.UtcNow);

    public Task<Room?> GetRoomAsync(int roomId) =>
        _context.Rooms.AsNoTracking().Include(x => x.Members).FirstOrDefaultAsync(x => x.Id == roomId);

    // ⭐ Ҷойи бандро индекси уникалии (ShowtimeId, SeatId) муайян мекунад
    public async Task<bool> AddAsync(Booking booking)
    {
        _context.Bookings.Add(booking);
        try { await _context.SaveChangesAsync(); return true; }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: "23505" })
        {
            return false; // Service → Fail("Ҷой аллакай банд аст", 409)
        }
    }

    public Task SaveAsync() => _context.SaveChangesAsync();

    public Task<Booking?> GetByIdAsync(int id) => WithDetails().FirstOrDefaultAsync(x => x.Id == id);

    public Task<List<Booking>> GetMyAsync(int userId) =>
        WithDetails().Where(x => x.UserId == userId).OrderByDescending(x => x.Id).ToListAsync();

    public async Task<(List<Booking> Items, int TotalCount)> GetPagedAsync(BookingFilter filter, int? cinemaId)
    {
        var query = WithDetails();
        if (cinemaId is not null) query = query.Where(x => x.Showtime.Hall.CinemaId == cinemaId);
        if (filter.ShowtimeId is not null) query = query.Where(x => x.ShowtimeId == filter.ShowtimeId);
        if (filter.Status is not null) query = query.Where(x => x.Status == filter.Status);

        var totalCount = await query.CountAsync();
        var items = await query.OrderByDescending(x => x.Id)
            .Skip((filter.PageNumber - 1) * filter.PageSize).Take(filter.PageSize).ToListAsync();
        return (items, totalCount);
    }

    public async Task<bool> TryMarkPaidAsync(int id) =>
        await _context.Bookings
            .Where(x => x.Id == id && x.Status == BookingStatus.Pending && x.ExpiresAt > DateTime.UtcNow &&
                x.Showtime.Status == ShowtimeStatus.Scheduled)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, BookingStatus.Paid)) > 0;

    public Task<bool> TryCancelAsync(int id) =>
        CloseAsync(_context.Bookings.Where(x => x.Id == id && x.Status == BookingStatus.Pending &&
            x.ExpiresAt > DateTime.UtcNow), id, BookingStatus.Cancelled);

    public Task<bool> TryExpireAsync(int id) =>
        CloseAsync(_context.Bookings.Where(x => x.Id == id && x.Status == BookingStatus.Pending &&
            x.ExpiresAt <= DateTime.UtcNow), id, BookingStatus.Expired);

    public Task<List<int>> GetExpiredIdsAsync() =>
        _context.Bookings.Where(x => x.Status == BookingStatus.Pending && x.ExpiresAt <= DateTime.UtcNow)
            .OrderBy(x => x.Id).Select(x => x.Id).ToListAsync();

    // Id-и сеансро бармегардонад; null → ҷой аллакай озод буд
    public async Task<int?> ReleaseSeatAsync(int bookingSeatId)
    {
        var changed = await _context.BookingSeats.Where(x => x.Id == bookingSeatId && x.IsActive)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.IsActive, false));
        if (changed == 0) return null;

        return await _context.BookingSeats.Where(x => x.Id == bookingSeatId)
            .Select(x => x.ShowtimeId).FirstAsync();
    }

    public async Task<List<int>> CancelForShowtimeAsync(int showtimeId)
    {
        var query = _context.Bookings.Where(x => x.ShowtimeId == showtimeId &&
            (x.Status == BookingStatus.Pending || x.Status == BookingStatus.Paid));

        var ids = await query.Select(x => x.Id).ToListAsync();
        await query.Where(x => ids.Contains(x.Id))
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, BookingStatus.Cancelled));
        await _context.BookingSeats.Where(x => ids.Contains(x.BookingId) && x.IsActive)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.IsActive, false));
        return ids;
    }

    // Ивази атомии статус: фақат як нафар (пардохт, бекоркунӣ ё worker) ғолиб мешавад
    private async Task<bool> CloseAsync(IQueryable<Booking> query, int id, BookingStatus status)
    {
        var changed = await query.ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, status));
        if (changed == 0) return false;

        await _context.BookingSeats.Where(x => x.BookingId == id)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.IsActive, false));
        return true;
    }

    private IQueryable<Booking> WithDetails() =>
        _context.Bookings.AsNoTracking()
            .Include(x => x.Showtime).ThenInclude(x => x.Movie)
            .Include(x => x.Showtime).ThenInclude(x => x.Hall).ThenInclude(x => x.Cinema)
            .Include(x => x.Seats).ThenInclude(x => x.Seat);
}

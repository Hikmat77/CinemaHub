using Application.DTOs.Waitlist;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class WaitlistRepository(AppDbContext context) : IWaitlistRepository
{
    private readonly AppDbContext _context = context;

    public Task<List<GetWaitlistEntryDto>> GetMyAsync(int userId) =>
        _context.WaitlistEntries
            .Where(x => x.UserId == userId)
            .OrderByDescending(x => x.Id)
            .Select(x => new GetWaitlistEntryDto(
                x.Id, x.ShowtimeId, x.Showtime.Movie.Title, x.Showtime.Hall.Cinema.Name, x.Showtime.Hall.Name,
                x.Showtime.StartsAt, x.Status, x.CreatedAt))
            .ToListAsync();

    public Task LockAsync(int showtimeId) =>
        _context.Database.ExecuteSqlAsync($"SELECT pg_advisory_xact_lock({showtimeId}, 0)");

    public Task<bool> IsWaitingAsync(int showtimeId, int userId) =>
        _context.WaitlistEntries.AnyAsync(x =>
            x.ShowtimeId == showtimeId && x.UserId == userId && x.Status == WaitlistStatus.Waiting);

    public async Task ReplaceAsync(WaitlistEntry entry)
    {
        await _context.WaitlistEntries
            .Where(x => x.ShowtimeId == entry.ShowtimeId && x.UserId == entry.UserId).ExecuteDeleteAsync();
        _context.WaitlistEntries.Add(entry);
        await _context.SaveChangesAsync();
    }

    public async Task<bool> DeleteAsync(int id, int userId) =>
        await _context.WaitlistEntries.Where(x => x.Id == id && x.UserId == userId).ExecuteDeleteAsync() > 0;

    public Task<WaitlistEntry?> GetFirstWaitingAsync(int showtimeId) =>
        _context.WaitlistEntries.AsNoTracking()
            .Where(x => x.ShowtimeId == showtimeId && x.Status == WaitlistStatus.Waiting &&
                !_context.BookingSeats.Any(s =>
                    s.ShowtimeId == showtimeId && s.IsActive && s.Booking.UserId == x.UserId))
            .OrderBy(x => x.Id).FirstOrDefaultAsync();

    public async Task<bool> TryMarkNotifiedAsync(int id) =>
        await _context.WaitlistEntries.Where(x => x.Id == id && x.Status == WaitlistStatus.Waiting)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.Status, WaitlistStatus.Notified)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow)) > 0;
}

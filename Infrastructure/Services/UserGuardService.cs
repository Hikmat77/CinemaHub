using Application.Common;
using Application.Contracts;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class UserGuardService(
    AppDbContext context,
    IUnitOfWork unitOfWork,
    INotificationService notificationService) : IUserGuardService
{
    private const int MaxViolations = 3;
    private static readonly TimeSpan CountPeriod = TimeSpan.FromHours(24);
    private static readonly TimeSpan BlockPeriod = TimeSpan.FromHours(24);

    private readonly AppDbContext _context = context;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;
    private readonly INotificationService _notificationService = notificationService;

    public async Task<bool> CanBookAsync(int userId)
    {
        var now = DateTime.UtcNow;
        return !await _context.Users.AnyAsync(x => x.Id == userId && x.BookingBlockedUntil > now);
    }

    public Task AddViolationAsync(int userId, int bookingId) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            await _context.Database.ExecuteSqlAsync(
                $"SELECT 1 FROM \"AspNetUsers\" WHERE \"Id\" = {userId} FOR NO KEY UPDATE");

            if (await _context.BookingViolations.AnyAsync(x => x.BookingId == bookingId))
                return GenericResponse<bool>.Ok(true);

            _context.BookingViolations.Add(new BookingViolation { UserId = userId, BookingId = bookingId });
            await _context.SaveChangesAsync();

            await BlockIfNeededAsync(userId);
            return GenericResponse<bool>.Ok(true);
        });

    private async Task BlockIfNeededAsync(int userId)
    {
        var now = DateTime.UtcNow;
        var from = now - CountPeriod;
        var blockedUntil = now + BlockPeriod;
        var stamp = Guid.NewGuid().ToString();

        var changed = await _context.Users
            .Where(x => x.Id == userId)
            .Where(x => _context.BookingViolations.Count(v =>
                v.UserId == userId &&
                v.CreatedAt > from &&
                (x.BookingBlockedUntil == null || v.CreatedAt > x.BookingBlockedUntil)) >= MaxViolations)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.BookingBlockedUntil, blockedUntil)
                .SetProperty(x => x.ConcurrencyStamp, stamp));
        if (changed == 0) return;

        await _notificationService.SendAsync(userId, "Брон муваққатан баста шуд",
            $"Шумо дар 24 соат {MaxViolations} бор ҷой банд карда, пул надодед. " +
            $"То {AppTime.ToLocal(blockedUntil):dd.MM.yyyy HH:mm} (вақти Душанбе) брон карда наметавонед.");
    }
}

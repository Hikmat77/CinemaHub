using Application.Common;
using Application.DTOs.Loyalty;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class LoyaltyRepository(AppDbContext context) : ILoyaltyRepository
{
    private readonly AppDbContext _context = context;

    public Task<LoyaltyAccount?> GetAsync(int userId) =>
        _context.LoyaltyAccounts.AsNoTracking().FirstOrDefaultAsync(x => x.UserId == userId);

    public Task<int> CountHistoryAsync(int userId) =>
        _context.BonusTransactions.CountAsync(x => x.LoyaltyAccount.UserId == userId);

    public Task<List<GetBonusTransactionDto>> GetHistoryAsync(int userId, PagedFilter filter) =>
        _context.BonusTransactions
            .Where(x => x.LoyaltyAccount.UserId == userId)
            .OrderByDescending(x => x.Id)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(x => new GetBonusTransactionDto(x.Id, x.Type, x.Amount, x.BookingId, x.TicketId, x.CreatedAt))
            .ToListAsync();

    public Task EnsureAsync(int userId) =>
        _context.Database.ExecuteSqlAsync($"""
            INSERT INTO "LoyaltyAccounts" ("UserId", "Balance", "TotalSpent", "Level", "CreatedAt")
            VALUES ({userId}, 0, 0, {nameof(LoyaltyLevel.Bronze)}, {DateTime.UtcNow})
            ON CONFLICT ("UserId") DO NOTHING
            """);

    public async Task<LoyaltyAccount?> LockAsync(int userId)
    {
        await _context.Database.ExecuteSqlAsync(
            $"""SELECT 1 FROM "LoyaltyAccounts" WHERE "UserId" = {userId} FOR UPDATE""");
        return await _context.LoyaltyAccounts.FirstOrDefaultAsync(x => x.UserId == userId);
    }

    public Task LockReturnsAsync() =>
        _context.Database.ExecuteSqlAsync($"SELECT pg_advisory_xact_lock(7001)");

    public Task<List<BonusTransaction>> GetByBookingAsync(int bookingId) =>
        _context.BonusTransactions.AsNoTracking().Where(x => x.BookingId == bookingId).ToListAsync();

    public Task<int> GetUserIdAsync(int accountId) =>
        _context.LoyaltyAccounts.Where(x => x.Id == accountId).Select(x => x.UserId).FirstAsync();

    public async Task AddTransactionAsync(BonusTransaction transaction)
    {
        _context.BonusTransactions.Add(transaction);
        await _context.SaveChangesAsync();
    }
}

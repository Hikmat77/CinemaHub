using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class PromoCodeRepository(AppDbContext context) : IPromoCodeRepository
{
    private readonly AppDbContext _context = context;

    public Task<List<PromoCode>> GetAllAsync() =>
        _context.PromoCodes.AsNoTracking().OrderByDescending(x => x.Id).ToListAsync();

    public Task<PromoCode?> GetByIdAsync(int id) => _context.PromoCodes.FirstOrDefaultAsync(x => x.Id == id);

    public Task<PromoCode?> GetByCodeAsync(string code) =>
        _context.PromoCodes.AsNoTracking().FirstOrDefaultAsync(x => x.Code == code);

    public Task<bool> CodeExistsAsync(string code, int exceptId) =>
        _context.PromoCodes.AnyAsync(x => x.Code == code && x.Id != exceptId);

    public async Task AddAsync(PromoCode promoCode)
    {
        _context.PromoCodes.Add(promoCode);
        await _context.SaveChangesAsync();
    }

    public Task SaveAsync() => _context.SaveChangesAsync();

    public async Task<bool> TryUseAsync(string code) =>
        await _context.PromoCodes
            .Where(x => x.Code == code && x.IsActive && x.UsedCount < x.MaxUses &&
                x.ValidFrom <= DateTime.UtcNow && x.ValidTo > DateTime.UtcNow)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.UsedCount, x => x.UsedCount + 1)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow)) > 0;

    public Task<bool> IsUsedByAsync(int promoCodeId, int userId) =>
        _context.PromoCodeUsages.AnyAsync(x => x.PromoCodeId == promoCodeId && x.UserId == userId);

    public async Task AddUsageAsync(PromoCodeUsage usage)
    {
        _context.PromoCodeUsages.Add(usage);
        await _context.SaveChangesAsync();
    }

    public async Task ReleaseAsync(int bookingId)
    {
        var usage = await _context.PromoCodeUsages.AsNoTracking().FirstOrDefaultAsync(x => x.BookingId == bookingId);
        if (usage is null) return;

        await _context.Database.ExecuteSqlAsync($"SELECT pg_advisory_xact_lock(7001)");
        if (await _context.PromoCodeUsages.Where(x => x.Id == usage.Id).ExecuteDeleteAsync() == 0) return;

        await _context.PromoCodes
            .Where(x => x.Id == usage.PromoCodeId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.UsedCount, x => x.UsedCount - 1)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow));
    }
}

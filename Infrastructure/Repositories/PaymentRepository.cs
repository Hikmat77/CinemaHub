using Application.DTOs.Payment;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Infrastructure.Repositories;

public class PaymentRepository(AppDbContext context) : IPaymentRepository
{
    private readonly AppDbContext _context = context;

    public async Task<bool> AddAsync(Payment payment)
    {
        _context.Payments.Add(payment);
        try { await _context.SaveChangesAsync(); return true; }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: "23505" })
        {
            return false; // Service → Fail("Ин аллакай пардохт шудааст", 409)
        }
    }

    // Атомӣ: ду баргардонидани якбора ҳеҷ гоҳ аз Amount зиёд намешавад
    public async Task<bool> TryRefundAsync(int paymentId, decimal amount) =>
        await _context.Payments
            .Where(x => x.Id == paymentId && x.RefundedAmount + amount <= x.Amount)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.Status, x => x.RefundedAmount + amount == x.Amount
                    ? PaymentStatus.Refunded
                    : PaymentStatus.PartiallyRefunded)
                .SetProperty(x => x.RefundedAmount, x => x.RefundedAmount + amount)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow)) > 0;

    public async Task<int> AddRefundAsync(Refund refund)
    {
        _context.Refunds.Add(refund);
        await _context.SaveChangesAsync();
        return refund.Id;
    }

    // Пардохтро то охири transaction қулф мекунад ва маблағи боқимондаро медиҳад
    public async Task<decimal> LockRemainingAsync(int paymentId)
    {
        await _context.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM \"Payments\" WHERE \"Id\" = {paymentId} FOR UPDATE");
        return await _context.Payments.Where(x => x.Id == paymentId)
            .Select(x => x.Amount - x.RefundedAmount).FirstOrDefaultAsync();
    }

    public Task<GetPaymentDto?> GetByIdAsync(int id) =>
        ToDto(_context.Payments.Where(x => x.Id == id)).FirstOrDefaultAsync();

    public Task<List<GetPaymentDto>> GetMyAsync(int userId) =>
        ToDto(_context.Payments.Where(x => x.UserId == userId).OrderByDescending(x => x.Id)).ToListAsync();

    public async Task<(List<GetPaymentDto> Items, int TotalCount)> GetPagedAsync(
        PaymentFilter filter, DateTime? fromUtc, DateTime? toUtc)
    {
        var query = _context.Payments.AsNoTracking();
        if (filter.CinemaId is not null) query = query.Where(x => x.CinemaId == filter.CinemaId);
        if (fromUtc is not null) query = query.Where(x => x.PaidAt >= fromUtc);
        if (toUtc is not null) query = query.Where(x => x.PaidAt < toUtc);

        var totalCount = await query.CountAsync();
        var items = await ToDto(query.OrderByDescending(x => x.Id)
            .Skip((filter.PageNumber - 1) * filter.PageSize).Take(filter.PageSize)).ToListAsync();
        return (items, totalCount);
    }

    public Task<BookingToPayDto?> GetBookingAsync(int bookingId) =>
        _context.Bookings.Where(x => x.Id == bookingId)
            .Select(x => new BookingToPayDto(
                x.Id, x.Showtime.Hall.CinemaId, x.UserId, x.User!.Email, x.Showtime.Movie.Title,
                x.Showtime.Hall.Cinema.Name, x.Showtime.Hall.Name, x.Showtime.StartsAt))
            .FirstOrDefaultAsync();

    public Task<bool> HasActivePledgeAsync(int paymentId) =>
        _context.ScreeningPledges.AnyAsync(x => x.PaymentId == paymentId && x.Status == PledgeStatus.Active);

    private static IQueryable<GetPaymentDto> ToDto(IQueryable<Payment> query) =>
        query.Select(x => new GetPaymentDto(
            x.Id, x.Purpose, x.ReferenceId, x.CinemaId, x.Cinema.Name, x.UserId,
            x.Amount, x.RefundedAmount, x.Method, x.Status, x.PaidAt));
}

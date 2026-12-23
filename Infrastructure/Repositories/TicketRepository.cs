using Application.DTOs.Payment;
using Application.Interfaces;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class TicketRepository(AppDbContext context) : ITicketRepository
{
    private readonly AppDbContext _context = context;

    public Task<List<PaidTicketDto>> GetByPaymentAsync(int paymentId) =>
        _context.Tickets.Where(x => x.PaymentId == paymentId)
            .OrderBy(x => x.BookingSeat.Seat.Row).ThenBy(x => x.BookingSeat.Seat.Number)
            .Select(x => new PaidTicketDto(
                x.Id, x.Code, x.BookingSeat.Seat.Row, x.BookingSeat.Seat.Number, x.PricePaid))
            .ToListAsync();

    public async Task<List<int>> CancelForPaymentAsync(int paymentId)
    {
        await _context.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM \"Tickets\" WHERE \"PaymentId\" = {paymentId} ORDER BY \"Id\" FOR UPDATE");
        var tickets = await _context.Tickets.AsNoTracking()
            .Where(x => x.PaymentId == paymentId &&
                (x.Status == TicketStatus.Active || x.Status == TicketStatus.Listed))
            .Select(x => new { x.Id, x.BookingSeatId }).ToListAsync();
        var ids = tickets.Select(x => x.Id).ToList();

        await _context.TicketListings.Where(x => ids.Contains(x.TicketId) && x.Status == ListingStatus.Open)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, ListingStatus.Cancelled));
        await _context.Tickets.Where(x => ids.Contains(x.Id))
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, TicketStatus.Cancelled));
        return tickets.Select(x => x.BookingSeatId).ToList();
    }

    public Task<bool> HasUsedAsync(int paymentId) =>
        _context.Tickets.AnyAsync(x => x.PaymentId == paymentId && x.Status == TicketStatus.Used);
}

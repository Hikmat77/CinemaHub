using Application.DTOs.Payment;
using Application.DTOs.Ticket;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class TicketRepository(AppDbContext context) : ITicketRepository
{
    private readonly AppDbContext _context = context;

    public Task LockShowtimeAsync(int showtimeId) =>
        _context.Database.ExecuteSqlAsync($"SELECT 1 FROM \"Showtimes\" WHERE \"Id\" = {showtimeId} FOR SHARE");

    public Task<BookingForTicketsDto?> GetBookingAsync(int bookingId) =>
        _context.Bookings.AsNoTracking().Where(x => x.Id == bookingId)
            .Select(x => new BookingForTicketsDto(
                x.UserId, x.TotalPrice, x.FinalPrice,
                x.Seats.Where(s => s.IsActive).OrderBy(s => s.Id)
                    .Select(s => new SeatForTicketDto(s.Id, s.ShowtimeId, s.Price)).ToList()))
            .FirstOrDefaultAsync();

    public async Task AddRangeAsync(List<Ticket> tickets)
    {
        _context.Tickets.AddRange(tickets);
        await _context.SaveChangesAsync();
    }

    public Task<List<GetTicketDto>> GetMyAsync(int userId) =>
        ToDto(_context.Tickets.Where(x => x.UserId == userId).OrderByDescending(x => x.Id)).ToListAsync();

    public Task<GetTicketDto?> GetByIdAsync(int id) =>
        ToDto(_context.Tickets.Where(x => x.Id == id)).FirstOrDefaultAsync();

    public Task<GetTicketDto?> GetByCodeAsync(string code) =>
        ToDto(_context.Tickets.Where(x => x.Code == code)).FirstOrDefaultAsync();

    public Task<Ticket?> FindAsync(int id) => _context.Tickets.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);

    public async Task<bool> TryUseAsync(int id, string code, int? checkedByUserId) =>
        await _context.Tickets
            .Where(x => x.Id == id && x.Code == code && x.Status == TicketStatus.Active)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.Status, TicketStatus.Used)
                .SetProperty(x => x.UsedAt, DateTime.UtcNow)
                .SetProperty(x => x.CheckedByUserId, checkedByUserId)) > 0;

    public async Task<bool> TryCancelAsync(int id) =>
        await _context.Tickets.Where(x => x.Id == id && x.Status == TicketStatus.Active)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, TicketStatus.Cancelled)) > 0;

    public async Task<List<TicketRefundDto>> CancelForShowtimeAsync(int showtimeId)
    {
        await _context.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM \"Tickets\" WHERE \"ShowtimeId\" = {showtimeId} ORDER BY \"Id\" FOR UPDATE");
        var tickets = await _context.Tickets
            .Where(x => x.ShowtimeId == showtimeId && x.Status != TicketStatus.Cancelled)
            .Select(x => new TicketRefundDto(x.Id, x.UserId, x.PaymentId, x.PricePaid)).ToListAsync();
        var ids = tickets.Select(x => x.Id).ToList();

        await _context.TicketListings.Where(x => ids.Contains(x.TicketId) && x.Status == ListingStatus.Open)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, ListingStatus.Cancelled));
        await _context.Tickets.Where(x => ids.Contains(x.Id))
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, TicketStatus.Cancelled));
        return tickets;
    }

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

    private static IQueryable<GetTicketDto> ToDto(IQueryable<Ticket> query) =>
        query.Select(x => new GetTicketDto(
            x.Id, x.Code, x.ShowtimeId, x.Showtime.Movie.Title,
            x.Showtime.Hall.CinemaId, x.Showtime.Hall.Cinema.Name, x.Showtime.Hall.Name,
            x.Showtime.StartsAt, x.Showtime.EndsAt,
            x.BookingSeat.Seat.Row, x.BookingSeat.Seat.Number, x.BookingSeat.Seat.Type,
            x.UserId, x.PricePaid, x.Status, x.UsedAt));
}

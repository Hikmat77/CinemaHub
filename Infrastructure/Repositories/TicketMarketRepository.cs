using Application.DTOs.TicketMarket;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class TicketMarketRepository(AppDbContext context) : ITicketMarketRepository
{
    private readonly AppDbContext _context = context;

    public Task<List<GetListingDto>> GetOpenAsync(ListingFilter filter, DateTime startsAfter)
    {
        var query = _context.TicketListings
            .Where(x => x.Status == ListingStatus.Open && x.Ticket.Showtime.StartsAt > startsAfter &&
                x.Price <= x.Ticket.Payment.Amount - x.Ticket.Payment.RefundedAmount);
        if (filter.ShowtimeId is not null) query = query.Where(x => x.Ticket.ShowtimeId == filter.ShowtimeId);
        if (filter.MovieId is not null) query = query.Where(x => x.Ticket.Showtime.MovieId == filter.MovieId);
        return ToDto(query.OrderBy(x => x.Ticket.Showtime.StartsAt).ThenBy(x => x.Price)).ToListAsync();
    }

    public Task<List<GetListingDto>> GetMyAsync(int sellerId) =>
        ToDto(_context.TicketListings.Where(x => x.SellerId == sellerId).OrderByDescending(x => x.Id)).ToListAsync();

    public Task<GetListingDto?> GetByIdAsync(int id) =>
        ToDto(_context.TicketListings.Where(x => x.Id == id)).FirstOrDefaultAsync();

    public Task LockTicketAsync(int ticketId) =>
        _context.Database.ExecuteSqlAsync($"SELECT 1 FROM \"Tickets\" WHERE \"Id\" = {ticketId} FOR UPDATE");

    public async Task<bool> TryListTicketAsync(int ticketId, int sellerId) =>
        await _context.Tickets
            .Where(x => x.Id == ticketId && x.UserId == sellerId && x.Status == TicketStatus.Active)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, TicketStatus.Listed)) > 0;

    public async Task AddAsync(TicketListing listing)
    {
        _context.TicketListings.Add(listing);
        await _context.SaveChangesAsync();
    }

    public async Task<bool> TrySellAsync(int id, int buyerId) =>
        await _context.TicketListings.Where(x => x.Id == id && x.Status == ListingStatus.Open)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.Status, ListingStatus.Sold)
                .SetProperty(x => x.BuyerId, buyerId)
                .SetProperty(x => x.SoldAt, DateTime.UtcNow)) > 0;

    public async Task<bool> TryCloseAsync(int id, bool expired)
    {
        var status = expired ? ListingStatus.Expired : ListingStatus.Cancelled;
        return await _context.TicketListings.Where(x => x.Id == id && x.Status == ListingStatus.Open)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, status)) > 0;
    }

    public Task UnlistTicketAsync(int ticketId) =>
        _context.Tickets.Where(x => x.Id == ticketId && x.Status == TicketStatus.Listed)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, TicketStatus.Active));

    public Task GiveTicketAsync(int ticketId, int buyerId, int paymentId, decimal price, string code) =>
        _context.Tickets.Where(x => x.Id == ticketId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.UserId, buyerId)
                .SetProperty(x => x.PaymentId, paymentId)
                .SetProperty(x => x.PricePaid, price)
                .SetProperty(x => x.Code, code)
                .SetProperty(x => x.Status, TicketStatus.Active));

    public async Task AddTransferAsync(TicketTransfer transfer)
    {
        _context.TicketTransfers.Add(transfer);
        await _context.SaveChangesAsync();
    }

    public Task<List<int>> GetExpiredIdsAsync(DateTime startsBefore) =>
        _context.TicketListings
            .Where(x => x.Status == ListingStatus.Open && x.Ticket.Showtime.StartsAt <= startsBefore)
            .OrderBy(x => x.Id).Select(x => x.Id).ToListAsync();

    private static IQueryable<GetListingDto> ToDto(IQueryable<TicketListing> query) =>
        query.Select(x => new GetListingDto(
            x.Id, x.TicketId, x.Ticket.ShowtimeId, x.Ticket.Showtime.Movie.Title,
            x.Ticket.Showtime.Hall.CinemaId, x.Ticket.Showtime.Hall.Cinema.Name, x.Ticket.Showtime.Hall.Name,
            x.Ticket.Showtime.StartsAt, x.Ticket.BookingSeat.Seat.Row, x.Ticket.BookingSeat.Seat.Number,
            x.Ticket.BookingSeat.Seat.Type, x.Price, x.Ticket.BookingSeat.Price,
            x.SellerId, x.Status, x.CreatedAt, x.SoldAt));
}

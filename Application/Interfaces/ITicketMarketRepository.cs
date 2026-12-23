using Application.DTOs.TicketMarket;
using Domain.Entities;

namespace Application.Interfaces;

public interface ITicketMarketRepository
{
    Task<List<GetListingDto>> GetOpenAsync(ListingFilter filter, DateTime startsAfter);
    Task<List<GetListingDto>> GetMyAsync(int sellerId);
    Task<GetListingDto?> GetByIdAsync(int id);

    Task LockTicketAsync(int ticketId);
    Task<bool> TryListTicketAsync(int ticketId, int sellerId);
    Task AddAsync(TicketListing listing);
    Task<bool> TrySellAsync(int id, int buyerId);
    Task<bool> TryCloseAsync(int id, bool expired);
    Task UnlistTicketAsync(int ticketId);
    Task GiveTicketAsync(int ticketId, int buyerId, int paymentId, decimal price, string code);
    Task AddTransferAsync(TicketTransfer transfer);
    Task<List<int>> GetExpiredIdsAsync(DateTime startsBefore);
}

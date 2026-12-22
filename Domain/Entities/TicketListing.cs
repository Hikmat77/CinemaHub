using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class TicketListing : BaseEntity
{
    public int TicketId { get; set; }
    public Ticket Ticket { get; set; } = null!;
    public int SellerId { get; set; }
    public AppUser Seller { get; set; } = null!;
    public int? BuyerId { get; set; }
    public AppUser? Buyer { get; set; }
    public decimal Price { get; set; }
    public ListingStatus Status { get; set; } = ListingStatus.Open;
    public DateTime? SoldAt { get; set; }
}

using Domain.Common;

namespace Domain.Entities;

public class TicketTransfer : BaseEntity
{
    public int TicketId { get; set; }
    public Ticket Ticket { get; set; } = null!;
    public int FromUserId { get; set; }
    public AppUser FromUser { get; set; } = null!;
    public int ToUserId { get; set; }
    public AppUser ToUser { get; set; } = null!;
    public decimal Price { get; set; }
}

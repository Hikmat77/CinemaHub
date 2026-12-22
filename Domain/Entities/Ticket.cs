using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class Ticket : BaseEntity
{
    public string Code { get; set; } = string.Empty;
    public int BookingSeatId { get; set; }
    public BookingSeat BookingSeat { get; set; } = null!;
    public int ShowtimeId { get; set; }
    public Showtime Showtime { get; set; } = null!;
    public int? UserId { get; set; }
    public AppUser? User { get; set; }
    public int PaymentId { get; set; }
    public Payment Payment { get; set; } = null!;
    public decimal PricePaid { get; set; }
    public TicketStatus Status { get; set; } = TicketStatus.Active;
    public DateTime? UsedAt { get; set; }
    public int? CheckedByUserId { get; set; }
}

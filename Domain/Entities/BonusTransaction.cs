using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class BonusTransaction : BaseEntity
{
    public int LoyaltyAccountId { get; set; }
    public LoyaltyAccount LoyaltyAccount { get; set; } = null!;
    public BonusType Type { get; set; }
    public decimal Amount { get; set; }
    public int? BookingId { get; set; }
    public int? TicketId { get; set; }
}

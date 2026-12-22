using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class LoyaltyAccount : BaseEntity
{
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public decimal Balance { get; set; }
    public decimal TotalSpent { get; set; }
    public LoyaltyLevel Level { get; set; } = LoyaltyLevel.Bronze;
}

using Domain.Enums;

namespace Application.Services;

public static class LoyaltyRules
{
    public static LoyaltyLevel GetLevel(decimal totalSpent) => totalSpent switch
    {
        >= 3000 => LoyaltyLevel.Platinum,
        >= 1500 => LoyaltyLevel.Gold,
        >= 500 => LoyaltyLevel.Silver,
        _ => LoyaltyLevel.Bronze
    };

    public static int GetBonusPercent(LoyaltyLevel level) => level switch
    {
        LoyaltyLevel.Platinum => 10,
        LoyaltyLevel.Gold => 7,
        LoyaltyLevel.Silver => 5,
        _ => 2
    };
}

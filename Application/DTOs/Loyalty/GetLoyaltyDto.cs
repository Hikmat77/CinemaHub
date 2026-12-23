using Domain.Enums;

namespace Application.DTOs.Loyalty;

public record GetLoyaltyDto(decimal Balance, decimal TotalSpent, LoyaltyLevel Level, int BonusPercent);

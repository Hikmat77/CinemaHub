namespace Application.DTOs.PromoCode;

public record GetPromoCodeDto(
    int Id,
    string Code,
    int DiscountPercent,
    DateTime ValidFrom,
    DateTime ValidTo,
    int MaxUses,
    int UsedCount,
    bool IsActive);

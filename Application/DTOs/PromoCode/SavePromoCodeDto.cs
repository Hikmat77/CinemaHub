namespace Application.DTOs.PromoCode;

public record SavePromoCodeDto(string Code, int DiscountPercent, DateTime ValidFrom, DateTime ValidTo, int MaxUses);

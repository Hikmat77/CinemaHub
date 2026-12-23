namespace Application.DTOs.PromoCode;

public record CheckPromoCodeDto(string Code, int DiscountPercent, DateTime ValidTo);

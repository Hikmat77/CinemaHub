using Domain.Entities;

namespace Application.Services;

public static class PromoCodeRules
{
    public static string Normalize(string code) => code.Trim().ToUpperInvariant();

    public static (string Message, int Code)? Check(PromoCode? promoCode)
    {
        if (promoCode is null) return ("Промокод ёфт нашуд", 404);
        if (!promoCode.IsActive) return ("Промокод ғайрифаъол аст", 409);
        if (promoCode.ValidFrom > DateTime.UtcNow) return ("Мӯҳлати промокод ҳанӯз сар нашудааст", 409);
        if (promoCode.ValidTo <= DateTime.UtcNow) return ("Мӯҳлати промокод гузашт", 409);
        if (promoCode.UsedCount >= promoCode.MaxUses) return ("Промокод тамом шуд", 409);
        return null;
    }
}

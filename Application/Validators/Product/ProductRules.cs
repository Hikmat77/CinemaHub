using FluentValidation;

namespace Application.Validators.Product;

public static class ProductRules
{
    public static void ProductName<T>(this IRuleBuilder<T, string> rule) =>
        rule.NotEmpty().WithMessage("Номи маҳсулот ҳатмист")
            .MaximumLength(150).WithMessage("Ном аз 150 ҳарф зиёд набошад");

    public static void ProductPrice<T>(this IRuleBuilder<T, decimal> rule) =>
        rule.InclusiveBetween(0.01m, 10_000m).WithMessage("Нарх аз 0.01 то 10000 сомонӣ бошад")
            .PrecisionScale(18, 2, true).WithMessage("Нарх то 2 рақам баъди вергул");
}

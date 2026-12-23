using FluentValidation;

namespace Application.Validators.Payment;

public static class TestCardRules
{
    public static IRuleBuilderOptions<T, string?> TestCard<T>(this IRuleBuilder<T, string?> rule) =>
        rule.Must(x => x is "ok" or "fail")
            .WithMessage("Корти тестӣ фақат \"ok\" ё \"fail\" аст. Рақами корти ҳақиқиро нанависед");
}

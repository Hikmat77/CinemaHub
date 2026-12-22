using FluentValidation;

namespace Application.Validators.Auth;

public static class PasswordRules
{
    public static IRuleBuilderOptions<T, string> StrongPassword<T>(this IRuleBuilder<T, string> rule) =>
        rule.NotEmpty().WithMessage("Парол ҳатмист")
            .MinimumLength(8).WithMessage("Парол аз 8 аломат кам набошад")
            .MaximumLength(100).WithMessage("Парол аз 100 аломат зиёд набошад")
            .Matches("[a-z]").WithMessage("Парол бояд ҳарфи хурди лотинӣ дошта бошад")
            .Matches("[A-Z]").WithMessage("Парол бояд ҳарфи калони лотинӣ дошта бошад")
            .Matches("[0-9]").WithMessage("Парол бояд рақам дошта бошад");
}

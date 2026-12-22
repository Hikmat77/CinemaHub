using Application.Common;
using Application.DTOs.Auth;
using FluentValidation;

namespace Application.Validators.Auth;

public class RegisterValidator : AbstractValidator<RegisterDto>
{
    public RegisterValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().WithMessage("Ному насаб ҳатмист")
                                .MaximumLength(150).WithMessage("Ному насаб аз 150 ҳарф зиёд набошад");
        RuleFor(x => x.Email).NotEmpty().WithMessage("Email ҳатмист")
                             .MaximumLength(256).WithMessage("Email аз 256 аломат зиёд набошад")
                             .EmailAddress().WithMessage("Email нодуруст аст");
        RuleFor(x => x.Password).StrongPassword();
        RuleFor(x => x.BirthDate).Must(x => x is null || x < DateOnly.FromDateTime(AppTime.ToLocal(DateTime.UtcNow)))
                                 .WithMessage("Санаи таваллуд нодуруст аст");
    }
}

using Application.DTOs.Auth;
using FluentValidation;

namespace Application.Validators.Auth;

public class LoginValidator : AbstractValidator<LoginDto>
{
    public LoginValidator()
    {
        RuleFor(x => x.Email).NotEmpty().WithMessage("Email ҳатмист");
        RuleFor(x => x.Password).NotEmpty().WithMessage("Парол ҳатмист");
    }
}

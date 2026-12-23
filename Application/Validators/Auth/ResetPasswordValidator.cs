using Application.DTOs.Auth;
using FluentValidation;

namespace Application.Validators.Auth;

public class ResetPasswordValidator : AbstractValidator<ResetPasswordDto>
{
    public ResetPasswordValidator()
    {
        RuleFor(x => x.Email).NotEmpty().WithMessage("Email ҳатмист");
        RuleFor(x => x.Token).NotEmpty().WithMessage("Рамзи барқарорсозӣ ҳатмист");
        RuleFor(x => x.NewPassword).StrongPassword();
    }
}

using Application.DTOs.Auth;
using FluentValidation;

namespace Application.Validators.Auth;

public class ResetPasswordValidator : AbstractValidator<ResetPasswordDto>
{
    public ResetPasswordValidator()
    {
        RuleFor(x => x.Email).NotEmpty().WithMessage("Email ҳатмист")
            .MaximumLength(256).WithMessage("Email аз 256 аломат зиёд набошад");
        RuleFor(x => x.Token).NotEmpty().WithMessage("Рамзи барқарорсозӣ ҳатмист");
        RuleFor(x => x.NewPassword).StrongPassword();
    }
}

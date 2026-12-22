using Application.DTOs.Auth;
using FluentValidation;

namespace Application.Validators.Auth;

public class ForgotPasswordValidator : AbstractValidator<ForgotPasswordDto>
{
    public ForgotPasswordValidator()
    {
        RuleFor(x => x.Email).NotEmpty().WithMessage("Email ҳатмист")
                             .MaximumLength(256).WithMessage("Email аз 256 аломат зиёд набошад")
                             .EmailAddress().WithMessage("Email нодуруст аст");
    }
}

using Application.DTOs.Auth;
using FluentValidation;

namespace Application.Validators.Auth;

public class ChangePasswordValidator : AbstractValidator<ChangePasswordDto>
{
    public ChangePasswordValidator()
    {
        RuleFor(x => x.CurrentPassword).NotEmpty().WithMessage("Пароли ҳозира ҳатмист");
        RuleFor(x => x.NewPassword).StrongPassword()
                                   .NotEqual(x => x.CurrentPassword).WithMessage("Пароли нав бояд дигар бошад");
    }
}

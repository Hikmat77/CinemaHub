using Application.DTOs.Auth;
using FluentValidation;

namespace Application.Validators.Auth;

public class RefreshTokenValidator : AbstractValidator<RefreshTokenDto>
{
    public RefreshTokenValidator()
    {
        RuleFor(x => x.RefreshToken).NotEmpty().WithMessage("Refresh token ҳатмист");
    }
}

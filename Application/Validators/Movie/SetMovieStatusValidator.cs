using Application.DTOs;
using FluentValidation;

namespace Application.Validators;

public class SetMovieStatusValidator : AbstractValidator<SetMovieStatusDto>
{
    public SetMovieStatusValidator() =>
        RuleFor(x => x.Status).IsInEnum().WithMessage("Статуси нодуруст");
}

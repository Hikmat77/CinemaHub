using Application.DTOs.Screening;
using FluentValidation;

namespace Application.Validators.Screening;

public class ScreeningFilterValidator : AbstractValidator<ScreeningFilter>
{
    public ScreeningFilterValidator()
    {
        RuleFor(x => x.Status).IsInEnum().WithMessage("Статус нодуруст аст");
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр нодуруст аст");
    }
}

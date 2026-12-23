using Application.DTOs.Screening;
using FluentValidation;

namespace Application.Validators.Screening;

public class ProposeScreeningValidator : AbstractValidator<ProposeScreeningDto>
{
    public ProposeScreeningValidator()
    {
        RuleFor(x => x.MovieId).GreaterThan(0).WithMessage("Филм ҳатмист");
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр ҳатмист");
        RuleFor(x => x.StartsAt).Must(x => x.Kind != DateTimeKind.Unspecified)
                                .WithMessage("Вақтро бо минтақа нависед, масалан 2026-12-25T18:00:00+05:00");
    }
}

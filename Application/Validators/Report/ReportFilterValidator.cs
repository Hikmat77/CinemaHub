using Application.DTOs.Report;
using FluentValidation;

namespace Application.Validators.Report;

public class ReportFilterValidator : AbstractValidator<ReportFilter>
{
    private static readonly DateOnly Min = new(2000, 1, 1);
    private static readonly DateOnly Max = new(2100, 1, 1);

    public ReportFilterValidator()
    {
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр нодуруст аст");
        RuleFor(x => x.From).InclusiveBetween(Min, Max).WithMessage("Санаи аввал нодуруст аст");
        RuleFor(x => x.To).InclusiveBetween(Min, Max).WithMessage("Санаи охир нодуруст аст");
    }
}

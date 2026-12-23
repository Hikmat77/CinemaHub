using Application.DTOs.Shift;
using FluentValidation;

namespace Application.Validators.Shift;

public class ShiftFilterValidator : AbstractValidator<ShiftFilter>
{
    private static readonly DateOnly Min = new(2000, 1, 1);
    private static readonly DateOnly Max = new(2100, 1, 1);

    public ShiftFilterValidator()
    {
        RuleFor(x => x.EmployeeId).GreaterThan(0).WithMessage("Корманд нодуруст аст");
        RuleFor(x => x.From).InclusiveBetween(Min, Max).WithMessage("Санаи аввал нодуруст аст");
        RuleFor(x => x.To).InclusiveBetween(Min, Max).WithMessage("Санаи охир нодуруст аст");
        RuleFor(x => x.To).Must((filter, to) => to is null || filter.From is null || to >= filter.From)
                          .WithMessage("Санаи охир аз санаи аввал пеш буда наметавонад");
    }
}

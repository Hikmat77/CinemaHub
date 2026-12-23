using Application.DTOs.Payment;
using FluentValidation;

namespace Application.Validators.Payment;

public class PaymentFilterValidator : AbstractValidator<PaymentFilter>
{
    public PaymentFilterValidator()
    {
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр нодуруст аст");
        RuleFor(x => x.To).Must((filter, to) => to is null || filter.From is null || to >= filter.From)
                          .WithMessage("Санаи охир аз санаи аввал пеш аст");
        RuleFor(x => x.To).Must(x => x is null || x < DateOnly.MaxValue.AddDays(-1)).WithMessage("Сана нодуруст аст");
        RuleFor(x => x.From).Must(x => x is null || x > DateOnly.MinValue.AddDays(1)).WithMessage("Сана нодуруст аст");
    }
}

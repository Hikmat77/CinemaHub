using Application.DTOs.Screening;
using FluentValidation;

namespace Application.Validators.Screening;

public class CreatePledgeValidator : AbstractValidator<CreatePledgeDto>
{
    public CreatePledgeValidator()
    {
        RuleFor(x => x.SeatsCount).InclusiveBetween(1, 8).WithMessage("Шумораи ҷойҳо аз 1 то 8 бошад");
        RuleFor(x => x.TestCard).Must(x => x is "ok" or "fail")
                                .WithMessage("Корти тестӣ фақат \"ok\" ё \"fail\" аст. Рақами корти ҳақиқиро нанависед");
    }
}

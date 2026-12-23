using Application.DTOs.Screening;
using FluentValidation;

namespace Application.Validators.Screening;

public class ApproveScreeningValidator : AbstractValidator<ApproveScreeningDto>
{
    public ApproveScreeningValidator()
    {
        RuleFor(x => x.HallId).GreaterThan(0).WithMessage("Зал ҳатмист");
        RuleFor(x => x.PricePerSeat).GreaterThan(0).WithMessage("Нарх бояд аз 0 зиёд бошад")
                                    .LessThanOrEqualTo(10000).WithMessage("Нарх аз 10000 сомонӣ зиёд набошад")
                                    .PrecisionScale(18, 2, true).WithMessage("Нарх то 2 рақам баъди вергул дошта бошад");
        RuleFor(x => x.MinSeats).GreaterThan(0).WithMessage("Шумораи ҳадди ақали ҷойҳо аз 0 зиёд бошад");
        RuleFor(x => x.Deadline).Must(x => x.Kind != DateTimeKind.Unspecified)
                                .WithMessage("Мӯҳлатро бо минтақа нависед, масалан 2026-12-25T18:00:00+05:00");
    }
}

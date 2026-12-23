using Application.DTOs.PriceRule;
using Domain.Enums;
using FluentValidation;

namespace Application.Validators.PriceRule;

public class SavePriceRuleValidator : AbstractValidator<SavePriceRuleDto>
{
    public SavePriceRuleValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Номи қоида ҳатмист")
                            .MaximumLength(150).WithMessage("Ном аз 150 ҳарф зиёд набошад");
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр нодуруст аст");
        RuleFor(x => x.Days).NotEqual(WeekDays.None).WithMessage("Ақаллан як рӯзро интихоб кунед")
                            .IsInEnum().WithMessage("Рӯзҳо нодурустанд");
        RuleFor(x => x.ToTime).NotEqual(x => x.FromTime).When(x => x.FromTime is not null)
                              .WithMessage("Вақти аввал ва охир як хел шуда наметавонад");
        RuleFor(x => x.SeatType).IsInEnum().WithMessage("Навъи ҷой нодуруст аст");
        RuleFor(x => x.Percent).NotEqual(0).WithMessage("Фоиз 0 шуда наметавонад")
                               .InclusiveBetween(-50, 200).WithMessage("Фоиз аз -50 то 200 бошад");
    }
}

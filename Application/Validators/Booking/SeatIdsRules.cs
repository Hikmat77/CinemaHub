using FluentValidation;

namespace Application.Validators.Booking;

public static class SeatIdsRules
{
    public const int MaxSeats = 8;

    public static void SeatIds<T>(this IRuleBuilderInitial<T, List<int>> rule) =>
        rule.Cascade(CascadeMode.Stop)
            .NotEmpty().WithMessage("Ақаллан як ҷой интихоб кунед")
            .Must(x => x.Count <= MaxSeats).WithMessage($"Аз {MaxSeats} ҷой зиёд гирифтан намешавад")
            .Must(x => x.Distinct().Count() == x.Count).WithMessage("Як ҷой ду бор навишта шудааст");
}

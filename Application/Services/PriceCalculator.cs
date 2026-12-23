using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public static class PriceCalculator
{
    private const decimal MinShare = 0.5m;

    public static decimal Calculate(
        decimal basePrice, int discountPercent, SeatType seatType, DateTime localStart, IEnumerable<PriceRule> rules)
    {
        var percent = rules.Where(x => Matches(x, seatType, localStart)).Sum(x => x.Percent);
        var price = basePrice * (1 + percent / 100m) * (1 - discountPercent / 100m);
        return Math.Round(Math.Max(price, basePrice * MinShare), 2, MidpointRounding.AwayFromZero);
    }

    private static bool Matches(PriceRule rule, SeatType seatType, DateTime localStart)
    {
        if (rule.SeatType is not null && rule.SeatType != seatType) return false;

        var from = rule.FromTime ?? TimeOnly.MinValue;
        var to = rule.ToTime ?? TimeOnly.MinValue;
        var time = TimeOnly.FromDateTime(localStart);
        if (from != to && !time.IsBetween(from, to)) return false;

        var startedYesterday = from > to && time < to;
        var day = startedYesterday ? localStart.AddDays(-1).DayOfWeek : localStart.DayOfWeek;
        return rule.Days.HasFlag(ToWeekDay(day));
    }

    private static WeekDays ToWeekDay(DayOfWeek day) => (WeekDays)(1 << (((int)day + 6) % 7));
}

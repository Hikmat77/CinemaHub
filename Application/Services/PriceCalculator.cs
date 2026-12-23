using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public static class PriceCalculator
{
    private const decimal MinShare = 0.5m; // нарх аз 50%-и BasePrice паст намешавад

    public static decimal Calculate(
        decimal basePrice, int discountPercent, SeatType seatType, DateTime localStart, IEnumerable<PriceRule> rules)
    {
        var percent = rules.Where(x => Matches(x, seatType, localStart)).Sum(x => x.Percent);
        var price = basePrice * (1 + percent / 100m) * (1 - discountPercent / 100m);
        return Math.Round(Math.Max(price, basePrice * MinShare), 2, MidpointRounding.AwayFromZero);
    }

    private static bool Matches(PriceRule rule, SeatType seatType, DateTime localStart) =>
        (rule.SeatType is null || rule.SeatType == seatType) &&
        rule.Days.HasFlag(ToWeekDay(localStart.DayOfWeek)) &&
        IsInTime(rule.FromTime, rule.ToTime, TimeOnly.FromDateTime(localStart));

    // FromTime дохил аст, ToTime не: қоидаҳои 10:00–18:00 ва 18:00–23:00 соати 18:00 ҳарду якбора кор намекунанд
    private static bool IsInTime(TimeOnly? from, TimeOnly? to, TimeOnly time)
    {
        if (from is not null && to is not null) return time.IsBetween(from.Value, to.Value); // 22:00–02:00 ҳам дуруст аст
        return (from is null || time >= from) && (to is null || time < to);
    }

    // DayOfWeek аз якшанбе сар мешавад, WeekDays аз душанбе
    private static WeekDays ToWeekDay(DayOfWeek day) => (WeekDays)(1 << (((int)day + 6) % 7));
}

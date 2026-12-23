namespace Application.Services;

public static class ShowtimeRules
{
    public const int CleaningMinutes = 20;

    public static DateTime GetEndsAt(DateTime startsAt, int movieMinutes) =>
        startsAt.AddMinutes(movieMinutes + CleaningMinutes);

    public static bool FitsWorkingHours(DateTime startsAt, DateTime endsAt, TimeOnly opensAt, TimeOnly closesAt)
    {
        if (opensAt == closesAt) return true;

        var overnight = closesAt <= opensAt;
        var day = startsAt.Date;
        if (overnight && TimeOnly.FromDateTime(startsAt) < closesAt) day = day.AddDays(-1);

        var opens = day + opensAt.ToTimeSpan();
        var closes = day.AddDays(overnight ? 1 : 0) + closesAt.ToTimeSpan();
        return startsAt >= opens && endsAt <= closes;
    }
}

using Application.Common;
using Domain.Entities;

namespace Application.Services;

public static class ShowtimeRules
{
    public const int CleaningMinutes = 20;

    public static DateTime GetEndsAt(DateTime startsAt, int movieMinutes) =>
        startsAt.AddMinutes(movieMinutes + CleaningMinutes);

    public static string? CheckTime(DateTime startsAt, int movieMinutes, Cinema cinema)
    {
        if (startsAt <= DateTime.UtcNow) return "Вақти сеанс бояд дар оянда бошад";
        if (startsAt > DateTime.UtcNow.AddYears(1)) return "Сеансро то 1 сол пеш гузоштан мумкин";

        var endsAt = GetEndsAt(startsAt, movieMinutes);
        return FitsWorkingHours(AppTime.ToLocal(startsAt), AppTime.ToLocal(endsAt), cinema.OpensAt, cinema.ClosesAt)
            ? null
            : $"Сеанс ба соатҳои корӣ ({cinema.OpensAt:HH\\:mm}–{cinema.ClosesAt:HH\\:mm}) намеғунҷад";
    }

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

using Application.Common;

namespace Application.Services;

// Рӯзҳои Душанбе → фосилаи UTC: [FromUtc, ToUtc)
public static class LocalPeriod
{
    public static DateOnly Today => DateOnly.FromDateTime(AppTime.ToLocal(DateTime.UtcNow));

    public static DateTime FromUtc(DateOnly from) => AppTime.ToUtc(from.ToDateTime(TimeOnly.MinValue));
    public static DateTime ToUtc(DateOnly to) => AppTime.ToUtc(to.AddDays(1).ToDateTime(TimeOnly.MinValue));
}

namespace Application.DTOs.Report;

public record OverviewDto(
    DateOnly Date,
    decimal TodayRevenue,
    decimal MonthRevenue,
    int TicketsSoldToday,
    int ShowtimesToday,
    decimal OccupancyToday);

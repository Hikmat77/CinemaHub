using Application.DTOs.Report;

namespace Application.Interfaces;

public interface IReportRepository
{
    Task<List<RevenueDayDto>> GetRevenueAsync(ReportQuery query);
    Task<List<TopMovieDto>> GetTopMoviesAsync(ReportQuery query, int count);
    Task<List<OccupancyDto>> GetOccupancyAsync(ReportQuery query);
    Task<List<CashierSalesDto>> GetCashiersAsync(ReportQuery query);
    Task<int> CountTicketsSoldAsync(ReportQuery query);
}

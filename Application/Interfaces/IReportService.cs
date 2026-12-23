using Application.Common;
using Application.DTOs.Report;

namespace Application.Interfaces;

public interface IReportService
{
    Task<GenericResponse<OverviewDto>> GetOverviewAsync();
    Task<GenericResponse<RevenueDto>> GetRevenueAsync(ReportFilter filter);
    Task<GenericResponse<List<TopMovieDto>>> GetTopMoviesAsync(ReportFilter filter);
    Task<GenericResponse<List<OccupancyDto>>> GetOccupancyAsync(ReportFilter filter);
    Task<GenericResponse<List<CashierSalesDto>>> GetCashiersAsync(ReportFilter filter);
}

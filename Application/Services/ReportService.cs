using Application.Common;
using Application.Contracts;
using Application.DTOs.Report;
using Application.Interfaces;
using Domain.Constants;

namespace Application.Services;

public class ReportService(IReportRepository repository, ICurrentUser currentUser) : IReportService
{
    private const int TopMoviesCount = 10;
    private const int DefaultDays = 30;

    private readonly IReportRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;

    public async Task<GenericResponse<OverviewDto>> GetOverviewAsync()
    {
        var today = LocalPeriod.Today;
        var filter = new ReportFilter { From = today, To = today };
        if (!TrySetCinema(filter)) return GenericResponse<OverviewDto>.Fail("Ин филиали шумо нест", 403);

        var day = ToQuery(today, today, filter.CinemaId);
        var month = ToQuery(new DateOnly(today.Year, today.Month, 1), today, filter.CinemaId);

        var todayRevenue = await _repository.GetRevenueAsync(day);
        var monthRevenue = await _repository.GetRevenueAsync(month);
        var halls = await _repository.GetOccupancyAsync(day);
        var seats = halls.Sum(x => x.TotalSeats);

        return GenericResponse<OverviewDto>.Ok(new OverviewDto(
            today,
            todayRevenue.Sum(x => x.Net),
            monthRevenue.Sum(x => x.Net),
            await _repository.CountTicketsSoldAsync(day),
            halls.Sum(x => x.Showtimes),
            seats == 0 ? 0 : Math.Round(halls.Sum(x => x.SoldSeats) * 100m / seats, 1)));
    }

    public Task<GenericResponse<RevenueDto>> GetRevenueAsync(ReportFilter filter) =>
        RunAsync(filter, async query =>
        {
            var days = await _repository.GetRevenueAsync(query);
            var paid = days.Sum(x => x.Paid);
            var refunded = days.Sum(x => x.Refunded);
            return new RevenueDto(filter.From!.Value, filter.To!.Value, paid, refunded, paid - refunded, days);
        });

    public Task<GenericResponse<List<TopMovieDto>>> GetTopMoviesAsync(ReportFilter filter) =>
        RunAsync(filter, query => _repository.GetTopMoviesAsync(query, TopMoviesCount));

    public Task<GenericResponse<List<OccupancyDto>>> GetOccupancyAsync(ReportFilter filter) =>
        RunAsync(filter, _repository.GetOccupancyAsync);

    public Task<GenericResponse<List<CashierSalesDto>>> GetCashiersAsync(ReportFilter filter) =>
        RunAsync(filter, _repository.GetCashiersAsync);

    private async Task<GenericResponse<T>> RunAsync<T>(ReportFilter filter, Func<ReportQuery, Task<T>> action)
    {
        if (!TrySetCinema(filter)) return GenericResponse<T>.Fail("Ин филиали шумо нест", 403);

        filter.To ??= LocalPeriod.Today;
        filter.From ??= filter.To.Value.AddDays(-DefaultDays + 1);
        if (filter.From > filter.To) return GenericResponse<T>.Fail("Санаи охир аз санаи аввал пеш аст");

        return GenericResponse<T>.Ok(await action(ToQuery(filter.From.Value, filter.To.Value, filter.CinemaId)));
    }

    private bool TrySetCinema(ReportFilter filter)
    {
        if (_currentUser.IsInRole(Roles.SuperAdmin)) return true;
        filter.CinemaId ??= _currentUser.CinemaId;
        return filter.CinemaId is not null && _currentUser.CanManageCinema(filter.CinemaId.Value);
    }

    private static ReportQuery ToQuery(DateOnly from, DateOnly to, int? cinemaId) =>
        new(LocalPeriod.FromUtc(from), LocalPeriod.ToUtc(to), cinemaId);
}

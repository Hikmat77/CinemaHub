using Application.Contracts;
using Application.DTOs.Report;
using Application.Interfaces;

namespace Application.Services;

public class DailyReportService(
    IDailyReportRepository repository,
    IReportRepository reportRepository,
    IEmailQueue emailQueue) : IDailyReportService
{
    private readonly IDailyReportRepository _repository = repository;
    private readonly IReportRepository _reportRepository = reportRepository;
    private readonly IEmailQueue _emailQueue = emailQueue;

    public async Task<int> SendAsync(CancellationToken cancellationToken)
    {
        var today = LocalPeriod.Today;
        var admins = await _repository.GetAdminsAsync();

        foreach (var cinema in admins.GroupBy(x => new { x.CinemaId, x.CinemaName }))
        {
            cancellationToken.ThrowIfCancellationRequested();
            var query = new ReportQuery(LocalPeriod.FromUtc(today), LocalPeriod.ToUtc(today), cinema.Key.CinemaId);
            var days = await _reportRepository.GetRevenueAsync(query);
            var tickets = await _reportRepository.CountTicketsSoldAsync(query);

            var body = $"{cinema.Key.CinemaName}, {today:dd.MM.yyyy}\n\n" +
                $"Пардохтҳо: {days.Sum(x => x.Paid):0.00} сомонӣ\n" +
                $"Баргардонида шуд: {days.Sum(x => x.Refunded):0.00} сомонӣ\n" +
                $"Даромад: {days.Sum(x => x.Net):0.00} сомонӣ\n" +
                $"Билетҳои фурӯхташуда: {tickets}";
            foreach (var admin in cinema)
                await _emailQueue.EnqueueAsync(admin.Email, $"CinemaHub: ҳисоботи {today:dd.MM.yyyy}", body);
        }

        return admins.Count;
    }
}

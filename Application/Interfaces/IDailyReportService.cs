namespace Application.Interfaces;

public interface IDailyReportService
{
    Task<int> SendAsync(CancellationToken cancellationToken);
}

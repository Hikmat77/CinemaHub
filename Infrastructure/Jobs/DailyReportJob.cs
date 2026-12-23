using Application.Interfaces;
using Microsoft.Extensions.Logging;
using Quartz;

namespace Infrastructure.Jobs;

[DisallowConcurrentExecution]
public class DailyReportJob(IDailyReportService service, ILogger<DailyReportJob> logger) : IJob
{
    private readonly IDailyReportService _service = service;
    private readonly ILogger<DailyReportJob> _logger = logger;

    public async ValueTask Execute(IJobExecutionContext context, CancellationToken cancellationToken)
    {
        var count = await _service.SendAsync(cancellationToken);
        _logger.LogInformation("Ҳисоботи ҳаррӯза ба {Count} Admin навишта шуд", count);
    }
}

using Application.Interfaces;
using Microsoft.Extensions.Logging;
using Quartz;

namespace Infrastructure.Jobs;

[DisallowConcurrentExecution]
public class SmartDiscountJob(IShowtimeService service, ILogger<SmartDiscountJob> logger) : IJob
{
    private readonly IShowtimeService _service = service;
    private readonly ILogger<SmartDiscountJob> _logger = logger;

    public async ValueTask Execute(IJobExecutionContext context, CancellationToken cancellationToken = default)
    {
        var count = await _service.ApplySmartDiscountAsync();
        if (count > 0) _logger.LogInformation("Тахфифи худкор ба {Count} сеанс гузошта шуд", count);
    }
}

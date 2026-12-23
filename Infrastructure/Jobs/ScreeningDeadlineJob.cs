using Application.Interfaces;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Quartz;

namespace Infrastructure.Jobs;

[DisallowConcurrentExecution]
public class ScreeningDeadlineJob(
    IScreeningService service,
    IServiceScopeFactory scopeFactory,
    ILogger<ScreeningDeadlineJob> logger) : IJob
{
    private readonly IScreeningService _service = service;
    private readonly IServiceScopeFactory _scopeFactory = scopeFactory;
    private readonly ILogger<ScreeningDeadlineJob> _logger = logger;

    public async ValueTask Execute(IJobExecutionContext context, CancellationToken cancellationToken = default)
    {
        foreach (var id in await _service.GetExpiredIdsAsync())
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var result = await scope.ServiceProvider.GetRequiredService<IScreeningService>().ExpireAsync(id);
                if (!result.Success)
                    _logger.LogWarning("Пешниҳоди {ScreeningId} баста нашуд: {Message}", id, result.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Пешниҳоди {ScreeningId} баста нашуд", id);
            }
        }
    }
}

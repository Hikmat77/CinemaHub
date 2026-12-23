using Application.Interfaces;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Quartz;

namespace Infrastructure.Jobs;

[DisallowConcurrentExecution]
public class ExpireListingsJob(IServiceScopeFactory scopeFactory, ILogger<ExpireListingsJob> logger) : IJob
{
    private readonly IServiceScopeFactory _scopeFactory = scopeFactory;
    private readonly ILogger<ExpireListingsJob> _logger = logger;

    public async ValueTask Execute(IJobExecutionContext context, CancellationToken cancellationToken)
    {
        List<int> ids;
        using (var scope = _scopeFactory.CreateScope())
            ids = await scope.ServiceProvider.GetRequiredService<ITicketMarketService>().GetExpiredIdsAsync();

        foreach (var id in ids)
        {
            cancellationToken.ThrowIfCancellationRequested();
            try
            {
                using var scope = _scopeFactory.CreateScope();
                await scope.ServiceProvider.GetRequiredService<ITicketMarketService>().ExpireAsync(id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Эълони {ListingId} баста нашуд", id);
            }
        }
    }
}

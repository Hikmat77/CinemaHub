using Application.Interfaces;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Jobs;

// Ҳар 30 сония бронҳои вақташ гузаштаро мебандад
public class ExpireBookingsWorker(IServiceScopeFactory scopeFactory, ILogger<ExpireBookingsWorker> logger)
    : BackgroundService
{
    private static readonly TimeSpan Interval = TimeSpan.FromSeconds(30);

    private readonly IServiceScopeFactory _scopeFactory = scopeFactory;
    private readonly ILogger<ExpireBookingsWorker> _logger = logger;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(Interval);
        try
        {
            do await ExpireAllAsync(stoppingToken);
            while (await timer.WaitForNextTickAsync(stoppingToken));
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { }
    }

    private async Task ExpireAllAsync(CancellationToken stoppingToken)
    {
        try
        {
            List<int> ids;
            using (var scope = _scopeFactory.CreateScope())
                ids = await scope.ServiceProvider.GetRequiredService<IBookingService>().GetExpiredIdsAsync();

            foreach (var id in ids)
            {
                if (stoppingToken.IsCancellationRequested) return;
                await ExpireOneAsync(id);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Рӯйхати бронҳои вақташ гузашта хонда нашуд");
        }
    }

    // Ҳар брон scope ва transaction-и худро дорад: хатои яке ба дигарон халал намерасонад
    private async Task ExpireOneAsync(int id)
    {
        try
        {
            using var scope = _scopeFactory.CreateScope();
            await scope.ServiceProvider.GetRequiredService<IBookingService>().ExpireAsync(id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Брон баста нашуд (BookingId = {BookingId})", id);
        }
    }
}

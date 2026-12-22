using Application.Contracts;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Stubs;

public class StubWaitlistService(ILogger<StubWaitlistService> logger) : IWaitlistService
{
    private readonly ILogger<StubWaitlistService> _logger = logger;

    public Task NotifyNextAsync(int showtimeId)
    {
        _logger.LogWarning("Stub: NotifyNextAsync коре накард (ShowtimeId = {ShowtimeId})", showtimeId);
        return Task.CompletedTask;
    }
}

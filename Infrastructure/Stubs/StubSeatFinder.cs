using Application.Contracts;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Stubs;

public class StubSeatFinder(ILogger<StubSeatFinder> logger) : ISeatFinder
{
    private readonly ILogger<StubSeatFinder> _logger = logger;

    public Task<List<int>> FindBestAsync(int showtimeId, int count)
    {
        _logger.LogWarning("Stub: FindBestAsync ҷой намеёбад (ShowtimeId = {ShowtimeId})", showtimeId);
        return Task.FromResult(new List<int>());
    }
}

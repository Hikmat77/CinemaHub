using Application.Contracts;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Stubs;

public class StubUserGuardService(ILogger<StubUserGuardService> logger) : IUserGuardService
{
    private readonly ILogger<StubUserGuardService> _logger = logger;

    public Task<bool> CanBookAsync(int userId) => Task.FromResult(true);

    public Task AddViolationAsync(int userId, int bookingId)
    {
        _logger.LogWarning("Stub: AddViolationAsync коре накард (BookingId = {BookingId})", bookingId);
        return Task.CompletedTask;
    }
}

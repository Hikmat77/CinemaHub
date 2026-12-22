using Application.Common;
using Application.Contracts;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Stubs;

public class StubPromoCodeService(ILogger<StubPromoCodeService> logger) : IPromoCodeService
{
    private readonly ILogger<StubPromoCodeService> _logger = logger;

    public Task<GenericResponse<decimal>> ApplyAsync(string code, int userId, int bookingId, decimal total) =>
        Task.FromResult(GenericResponse<decimal>.Fail("Модули промокод ҳанӯз тайёр нест", 501));

    public Task ReleaseAsync(int bookingId)
    {
        _logger.LogWarning("Stub: ReleaseAsync коре накард (BookingId = {BookingId})", bookingId);
        return Task.CompletedTask;
    }
}

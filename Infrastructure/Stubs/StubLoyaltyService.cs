using Application.Common;
using Application.Contracts;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Stubs;

public class StubLoyaltyService(ILogger<StubLoyaltyService> logger) : ILoyaltyService
{
    private readonly ILogger<StubLoyaltyService> _logger = logger;

    public Task<GenericResponse<decimal>> SpendAsync(int userId, int bookingId, decimal amount) =>
        Task.FromResult(GenericResponse<decimal>.Fail("Модули бонус ҳанӯз тайёр нест", 501));

    public Task ReturnAsync(int bookingId)
    {
        _logger.LogWarning("Stub: ReturnAsync коре накард (BookingId = {BookingId})", bookingId);
        return Task.CompletedTask;
    }

    public Task EarnAsync(int userId, int ticketId, decimal amount)
    {
        _logger.LogWarning("Stub: EarnAsync коре накард (TicketId = {TicketId})", ticketId);
        return Task.CompletedTask;
    }
}

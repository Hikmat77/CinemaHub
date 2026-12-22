using Application.Contracts;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Stubs;

public class StubTicketFlow(ILogger<StubTicketFlow> logger) : ITicketFlow
{
    private readonly ILogger<StubTicketFlow> _logger = logger;

    public Task CreateForBookingAsync(int bookingId, int paymentId)
    {
        _logger.LogWarning("Stub: CreateForBookingAsync коре накард (BookingId = {BookingId})", bookingId);
        return Task.CompletedTask;
    }

    public Task CancelForShowtimeAsync(int showtimeId, string reason)
    {
        _logger.LogWarning("Stub: CancelForShowtimeAsync коре накард (ShowtimeId = {ShowtimeId})", showtimeId);
        return Task.CompletedTask;
    }
}

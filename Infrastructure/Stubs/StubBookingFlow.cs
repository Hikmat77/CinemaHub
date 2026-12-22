using Application.Common;
using Application.Contracts;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Stubs;

public class StubBookingFlow(ILogger<StubBookingFlow> logger) : IBookingFlow
{
    private readonly ILogger<StubBookingFlow> _logger = logger;

    public Task<GenericResponse<PaidBooking>> MarkPaidAsync(int bookingId) =>
        Task.FromResult(GenericResponse<PaidBooking>.Fail("Модули брон ҳанӯз тайёр нест", 501));

    public Task<GenericResponse<int>> CreatePaidAsync(
        int userId, int showtimeId, List<int> seatIds, decimal pricePerSeat) =>
        Task.FromResult(GenericResponse<int>.Fail("Модули брон ҳанӯз тайёр нест", 501));

    public Task ReleaseSeatAsync(int bookingSeatId)
    {
        _logger.LogWarning("Stub: ReleaseSeatAsync коре накард (BookingSeatId = {BookingSeatId})", bookingSeatId);
        return Task.CompletedTask;
    }

    public Task CancelForShowtimeAsync(int showtimeId)
    {
        _logger.LogWarning("Stub: CancelForShowtimeAsync коре накард (ShowtimeId = {ShowtimeId})", showtimeId);
        return Task.CompletedTask;
    }
}

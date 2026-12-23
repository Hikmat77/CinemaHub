using Application.Common;
using Application.Contracts;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

public class TicketFlow(
    ITicketRepository repository,
    IPaymentRepository paymentRepository,
    IPaymentFlow paymentFlow,
    INotificationService notificationService,
    IUnitOfWork unitOfWork) : ITicketFlow
{
    private const int MaxReasonLength = 500;

    private readonly ITicketRepository _repository = repository;
    private readonly IPaymentRepository _paymentRepository = paymentRepository;
    private readonly IPaymentFlow _paymentFlow = paymentFlow;
    private readonly INotificationService _notificationService = notificationService;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public async Task CreateForBookingAsync(int bookingId, int paymentId)
    {
        var booking = await _repository.GetBookingAsync(bookingId);
        if (booking is null || booking.Seats.Count == 0)
            throw new InvalidOperationException($"Брони {bookingId} ҷой надорад, билет сохта намешавад");

        var prices = SplitPrice(booking.FinalPrice, booking.TotalPrice, booking.Seats.Select(x => x.Price).ToList());
        await _repository.AddRangeAsync(booking.Seats.Select((seat, i) => new Ticket
        {
            Code = CodeGenerator.TicketCode(),
            BookingSeatId = seat.BookingSeatId,
            ShowtimeId = seat.ShowtimeId,
            UserId = booking.UserId,
            PaymentId = paymentId,
            PricePaid = prices[i]
        }).ToList());
    }

    public Task CancelForShowtimeAsync(int showtimeId, string reason) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var tickets = await _repository.CancelForShowtimeAsync(showtimeId);
            var text = reason.Length > MaxReasonLength ? reason[..MaxReasonLength] : reason;
            var refunded = new Dictionary<int, decimal>();

            foreach (var group in tickets.GroupBy(x => x.PaymentId).OrderBy(x => x.Key))
            {
                var amount = Math.Min(group.Sum(x => x.PricePaid), await _paymentRepository.LockRemainingAsync(group.Key));
                if (amount > 0)
                {
                    var refund = await _paymentFlow.RefundAsync(group.Key, amount, text);
                    if (!refund.Success) throw new InvalidOperationException(refund.Message);
                }

                if (group.First().UserId is { } userId)
                    refunded[userId] = refunded.GetValueOrDefault(userId) + amount;
            }

            foreach (var (userId, amount) in refunded)
                await _notificationService.SendAsync(userId, "Сеанс бекор шуд",
                    $"Билети шумо бекор шуд, {amount:0.00} сомонӣ баргашт. Сабаб: {text}");
            return GenericResponse<bool>.Ok(true);
        });

    private static List<decimal> SplitPrice(decimal finalPrice, decimal totalPrice, List<decimal> seatPrices)
    {
        var parts = seatPrices
            .Select(x => totalPrice == 0 ? 0 : Math.Floor(finalPrice * x / totalPrice * 100) / 100)
            .ToList();
        parts[^1] = finalPrice - parts.Take(parts.Count - 1).Sum();
        return parts;
    }
}

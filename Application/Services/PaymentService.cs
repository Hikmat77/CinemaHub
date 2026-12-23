using Application.Common;
using Application.Contracts;
using Application.DTOs.Payment;
using Application.Interfaces;
using Domain.Constants;
using Domain.Enums;

namespace Application.Services;

public class PaymentService(
    IPaymentRepository repository,
    ITicketRepository ticketRepository,
    IFoodOrderRepository foodOrderRepository,
    IPaymentFlow paymentFlow,
    ITicketFlow ticketFlow,
    IBookingFlow bookingFlow,
    INotificationService notificationService,
    IEmailQueue emailQueue,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork) : IPaymentService
{
    private readonly IPaymentRepository _repository = repository;
    private readonly ITicketRepository _ticketRepository = ticketRepository;
    private readonly IFoodOrderRepository _foodOrderRepository = foodOrderRepository;
    private readonly IPaymentFlow _paymentFlow = paymentFlow;
    private readonly ITicketFlow _ticketFlow = ticketFlow;
    private readonly IBookingFlow _bookingFlow = bookingFlow;
    private readonly INotificationService _notificationService = notificationService;
    private readonly IEmailQueue _emailQueue = emailQueue;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public Task<GenericResponse<BookingPaymentDto>> PayBookingAsync(int bookingId, PayDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var booking = await _repository.GetBookingAsync(bookingId);
            if (booking is null) return Fail("Брон ёфт нашуд", 404);
            if (!CanPay(booking)) return Fail("Ин брони шумо нест", 403);

            var paid = await _bookingFlow.MarkPaidAsync(bookingId);
            if (!paid.Success) return Fail(paid.Message, paid.StatusCode);

            var charge = await _paymentFlow.ChargeAsync(new ChargeRequest(
                PaymentPurpose.Booking, bookingId, paid.Data!.CinemaId, paid.Data.UserId,
                paid.Data.Amount, dto.Method, dto.TestCard));
            if (!charge.Success) return Fail(charge.Message, charge.StatusCode);

            await _ticketFlow.CreateForBookingAsync(bookingId, charge.Data);
            var tickets = await _ticketRepository.GetByPaymentAsync(charge.Data);
            if (tickets.Count == 0) return Fail("Билет сохта нашуд", 500);

            await NotifyAsync(booking, tickets);

            return GenericResponse<BookingPaymentDto>.Ok(
                new BookingPaymentDto(charge.Data, bookingId, paid.Data.Amount, tickets), "Пардохт қабул шуд", 201);
        });

    public async Task<GenericResponse<List<GetPaymentDto>>> GetMyAsync()
    {
        if (_currentUser.UserId is not { } userId)
            return GenericResponse<List<GetPaymentDto>>.Fail("Аввал ба система дароед", 401);
        return GenericResponse<List<GetPaymentDto>>.Ok(await _repository.GetMyAsync(userId));
    }

    public async Task<PagedResponse<GetPaymentDto>> GetAllAsync(PaymentFilter filter)
    {
        if (!_currentUser.IsInRole(Roles.SuperAdmin))
        {
            filter.CinemaId ??= _currentUser.CinemaId;
            if (filter.CinemaId is null || !_currentUser.CanManageCinema(filter.CinemaId.Value))
                return PagedResponse<GetPaymentDto>.Fail("Ин филиали шумо нест", 403);
        }

        var (items, totalCount) = await _repository.GetPagedAsync(
            filter,
            filter.From is null ? null : LocalPeriod.FromUtc(filter.From.Value),
            filter.To is null ? null : LocalPeriod.ToUtc(filter.To.Value));
        return PagedResponse<GetPaymentDto>.Ok(items, totalCount, filter);
    }

    public async Task<GenericResponse<GetPaymentDto>> GetByIdAsync(int id)
    {
        var payment = await _repository.GetByIdAsync(id);
        if (payment is null) return GenericResponse<GetPaymentDto>.Fail("Пардохт ёфт нашуд", 404);

        var isOwner = payment.UserId is not null && payment.UserId == _currentUser.UserId;
        return isOwner || IsAdminOf(payment.CinemaId)
            ? GenericResponse<GetPaymentDto>.Ok(payment)
            : GenericResponse<GetPaymentDto>.Fail("Ин пардохти шумо нест", 403);
    }

    public Task<GenericResponse<GetPaymentDto>> RefundAsync(int id, RefundPaymentDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var payment = await _repository.GetByIdAsync(id);
            if (payment is null) return GenericResponse<GetPaymentDto>.Fail("Пардохт ёфт нашуд", 404);
            if (!IsAdminOf(payment.CinemaId))
                return GenericResponse<GetPaymentDto>.Fail("Ин филиали шумо нест", 403);
            if (await _repository.HasActivePledgeAsync(id))
                return GenericResponse<GetPaymentDto>.Fail("Ин пул дар «Сеанси мардумӣ» аст, он ҷо бармегардад", 409);

            var isFull = dto.Amount is null || dto.Amount == payment.Amount - payment.RefundedAmount;
            if (isFull)
            {
                var bookingSeatIds = await _ticketRepository.CancelForPaymentAsync(id);
                if (await _ticketRepository.HasUsedAsync(id))
                    return GenericResponse<GetPaymentDto>.Fail(
                        "Билети ин пардохт истифода шудааст, пули пурра барнамегардад", 409);

                foreach (var bookingSeatId in bookingSeatIds)
                    await _bookingFlow.ReleaseSeatAsync(bookingSeatId);
                if (payment.Purpose == PaymentPurpose.FoodOrder) await CancelFoodOrderAsync(payment.ReferenceId);
            }

            var remaining = await _repository.LockRemainingAsync(id);
            if (remaining <= 0) return GenericResponse<GetPaymentDto>.Fail("Пул аллакай баргаштааст", 409);
            if (dto.Amount is not null && isFull != (dto.Amount == remaining))
                return GenericResponse<GetPaymentDto>.Fail("Маблағ иваз шуд, аз нав кӯшиш кунед", 409);

            var amount = isFull ? remaining : dto.Amount!.Value;
            var refund = await _paymentFlow.RefundAsync(id, amount, dto.Reason.Trim());
            if (!refund.Success) return GenericResponse<GetPaymentDto>.Fail(refund.Message, refund.StatusCode);

            if (payment.UserId is not null)
                await _notificationService.SendAsync(
                    payment.UserId.Value, "Пул баргашт", $"{amount:0.00} сомонӣ баргашт. Сабаб: {dto.Reason.Trim()}");

            return GenericResponse<GetPaymentDto>.Ok((await _repository.GetByIdAsync(id))!, "Пул баргашт");
        });

    private async Task CancelFoodOrderAsync(int orderId)
    {
        if (await _foodOrderRepository.TryChangeStatusAsync(orderId, FoodOrderStatus.Paid, FoodOrderStatus.Cancelled) ||
            await _foodOrderRepository.TryChangeStatusAsync(orderId, FoodOrderStatus.Ready, FoodOrderStatus.Cancelled))
            await _foodOrderRepository.ReturnStockAsync(orderId);
    }

    private bool CanPay(BookingToPayDto booking) =>
        (booking.UserId is not null && booking.UserId == _currentUser.UserId) ||
        (Roles.Desk.Split(',').Any(_currentUser.IsInRole) && _currentUser.CanManageCinema(booking.CinemaId));

    private bool IsAdminOf(int cinemaId) =>
        Roles.Admins.Split(',').Any(_currentUser.IsInRole) && _currentUser.CanManageCinema(cinemaId);

    private async Task NotifyAsync(BookingToPayDto booking, List<PaidTicketDto> tickets)
    {
        if (booking.UserId is null) return;

        var startsAt = AppTime.ToLocal(booking.StartsAt).ToString("dd.MM.yyyy HH:mm");
        await _notificationService.SendAsync(booking.UserId.Value, "Билет тайёр аст",
            $"«{booking.MovieTitle}», {startsAt}. Шумораи билетҳо: {tickets.Count}");

        if (string.IsNullOrWhiteSpace(booking.Email)) return;
        var lines = tickets.Select(x => $"Қатор {x.Row}, ҷой {x.Number}: {x.Code}");
        await _emailQueue.EnqueueAsync(booking.Email, "CinemaHub: билетҳои шумо",
            $"«{booking.MovieTitle}»\n{booking.CinemaName}, {booking.HallName}\n{startsAt}\n\n{string.Join("\n", lines)}\n\n" +
            "Кодро дар даромад нишон диҳед.");
    }

    private static GenericResponse<BookingPaymentDto> Fail(string message, int statusCode) =>
        GenericResponse<BookingPaymentDto>.Fail(message, statusCode);
}

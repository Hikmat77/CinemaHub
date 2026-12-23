using Application.Common;
using Application.Contracts;
using Application.DTOs.Ticket;
using Application.Interfaces;
using Domain.Constants;
using Domain.Enums;

namespace Application.Services;

public class TicketService(
    ITicketRepository repository,
    IPaymentRepository paymentRepository,
    IPaymentFlow paymentFlow,
    IBookingFlow bookingFlow,
    ILoyaltyService loyaltyService,
    INotificationService notificationService,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork) : ITicketService
{
    private const int CheckOpensMinutes = 60;
    private const int ReturnClosesHours = 2;

    private readonly ITicketRepository _repository = repository;
    private readonly IPaymentRepository _paymentRepository = paymentRepository;
    private readonly IPaymentFlow _paymentFlow = paymentFlow;
    private readonly IBookingFlow _bookingFlow = bookingFlow;
    private readonly ILoyaltyService _loyaltyService = loyaltyService;
    private readonly INotificationService _notificationService = notificationService;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public async Task<GenericResponse<List<GetTicketDto>>> GetMyAsync()
    {
        if (_currentUser.UserId is not { } userId)
            return GenericResponse<List<GetTicketDto>>.Fail("Аввал ба система дароед", 401);
        return GenericResponse<List<GetTicketDto>>.Ok(await _repository.GetMyAsync(userId));
    }

    public async Task<GenericResponse<GetTicketDto>> GetByIdAsync(int id)
    {
        var ticket = await _repository.GetByIdAsync(id);
        if (ticket is null) return Fail("Билет ёфт нашуд", 404);
        return IsOwner(ticket) ? GenericResponse<GetTicketDto>.Ok(ticket) : Fail("Ин билети шумо нест", 403);
    }

    public Task<GenericResponse<GetTicketDto>> CheckAsync(CheckTicketDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var code = dto.Code.Trim().ToUpperInvariant();
            var ticket = await _repository.GetByCodeAsync(code);
            if (ticket is null) return Fail("Билет ёфт нашуд", 404);
            if (!_currentUser.CanManageCinema(ticket.CinemaId)) return Fail("Ин билети филиали дигар аст", 403);
            if (ticket.Status != TicketStatus.Active) return Fail(WhyNotActive(ticket.Status), 409);

            var now = DateTime.UtcNow;
            if (now < ticket.StartsAt.AddMinutes(-CheckOpensMinutes))
                return Fail($"Даромад {CheckOpensMinutes} дақиқа пеш аз сеанс кушода мешавад", 409);
            if (now > ticket.EndsAt) return Fail("Сеанс тамом шуд", 409);

            if (!await _repository.TryUseAsync(ticket.Id, code, _currentUser.UserId))
                return Fail(await WhyNotActiveAsync(ticket.Id), 409);

            if (ticket.UserId is not null)
                await _loyaltyService.EarnAsync(ticket.UserId.Value, ticket.Id, ticket.PricePaid);

            return GenericResponse<GetTicketDto>.Ok(
                (await _repository.GetByIdAsync(ticket.Id))!, "Марҳамат, дароед");
        });

    public Task<GenericResponse<GetTicketDto>> ReturnAsync(int id) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var ticket = await _repository.GetByIdAsync(id);
            if (ticket is null) return Fail("Билет ёфт нашуд", 404);
            if (!CanReturn(ticket)) return Fail("Ин билети шумо нест", 403);

            await _repository.LockShowtimeAsync(ticket.ShowtimeId);
            if (DateTime.UtcNow > ticket.StartsAt.AddHours(-ReturnClosesHours))
                return Fail($"Билетро то {ReturnClosesHours} соат пеш аз сеанс баргардонидан мумкин", 409);
            if (!await _repository.TryCancelAsync(id)) return Fail(await WhyNotActiveAsync(id), 409);

            var locked = (await _repository.FindAsync(id))!;
            var amount = Math.Min(locked.PricePaid, await _paymentRepository.LockRemainingAsync(locked.PaymentId));
            if (amount > 0)
            {
                var refund = await _paymentFlow.RefundAsync(locked.PaymentId, amount, $"Билети {id} баргашт");
                if (!refund.Success) return Fail(refund.Message, refund.StatusCode);
            }

            await _bookingFlow.ReleaseSeatAsync(locked.BookingSeatId);
            if (locked.UserId is not null)
                await _notificationService.SendAsync(locked.UserId.Value, "Билет баргашт",
                    $"«{ticket.MovieTitle}»: {amount:0.00} сомонӣ баргашт");

            return GenericResponse<GetTicketDto>.Ok((await _repository.GetByIdAsync(id))!, "Билет баргашт");
        });

    private bool IsOwner(GetTicketDto ticket) =>
        ticket.UserId is not null && ticket.UserId == _currentUser.UserId;

    private bool CanReturn(GetTicketDto ticket) =>
        IsOwner(ticket) ||
        (Roles.Desk.Split(',').Any(_currentUser.IsInRole) && _currentUser.CanManageCinema(ticket.CinemaId));

    private async Task<string> WhyNotActiveAsync(int id) => WhyNotActive((await _repository.FindAsync(id))?.Status);

    private static string WhyNotActive(TicketStatus? status) => status switch
    {
        TicketStatus.Used => "Билет аллакай истифода шудааст",
        TicketStatus.Listed => "Билет дар бозор аст, аввал эълонро бекор кунед",
        TicketStatus.Cancelled => "Билет бекор шудааст",
        _ => "Билет иваз шуд, аз нав кӯшиш кунед"
    };

    private static GenericResponse<GetTicketDto> Fail(string message, int statusCode) =>
        GenericResponse<GetTicketDto>.Fail(message, statusCode);
}

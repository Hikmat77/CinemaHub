using Application.Common;
using Application.Contracts;
using Application.DTOs.Ticket;
using Application.DTOs.TicketMarket;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class TicketMarketService(
    ITicketMarketRepository repository,
    ITicketRepository ticketRepository,
    IPaymentRepository paymentRepository,
    IPaymentFlow paymentFlow,
    INotificationService notificationService,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork) : ITicketMarketService
{
    private const int CloseMinutes = 30;

    private readonly ITicketMarketRepository _repository = repository;
    private readonly ITicketRepository _ticketRepository = ticketRepository;
    private readonly IPaymentRepository _paymentRepository = paymentRepository;
    private readonly IPaymentFlow _paymentFlow = paymentFlow;
    private readonly INotificationService _notificationService = notificationService;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    private static DateTime CloseTime => DateTime.UtcNow.AddMinutes(CloseMinutes);

    public async Task<GenericResponse<List<GetListingDto>>> GetOpenAsync(ListingFilter filter) =>
        GenericResponse<List<GetListingDto>>.Ok(await _repository.GetOpenAsync(filter, CloseTime));

    public async Task<GenericResponse<List<GetListingDto>>> GetMyAsync()
    {
        if (_currentUser.UserId is not { } userId)
            return GenericResponse<List<GetListingDto>>.Fail("Аввал ба система дароед", 401);
        return GenericResponse<List<GetListingDto>>.Ok(await _repository.GetMyAsync(userId));
    }

    public Task<GenericResponse<GetListingDto>> CreateAsync(CreateListingDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (_currentUser.UserId is not { } userId)
                return GenericResponse<GetListingDto>.Fail("Аввал ба система дароед", 401);

            var ticket = await _ticketRepository.GetByIdAsync(dto.TicketId);
            if (ticket is null) return GenericResponse<GetListingDto>.Fail("Билет ёфт нашуд", 404);
            if (ticket.UserId != userId) return GenericResponse<GetListingDto>.Fail("Ин билети шумо нест", 403);
            if (ticket.StartsAt <= CloseTime)
                return GenericResponse<GetListingDto>.Fail($"То сеанс камтар аз {CloseMinutes} дақиқа монд", 409);
            if (dto.Price > ticket.PricePaid)
                return GenericResponse<GetListingDto>.Fail($"Нарх аз {ticket.PricePaid:0.00} сомонӣ зиёд набошад");

            await _ticketRepository.LockShowtimeAsync(ticket.ShowtimeId);
            if (!await _repository.TryListTicketAsync(dto.TicketId, userId))
                return GenericResponse<GetListingDto>.Fail("Фақат билети фаъолро фурӯхтан мумкин", 409);

            var listed = (await _ticketRepository.FindAsync(dto.TicketId))!;
            var remaining = await _paymentRepository.LockRemainingAsync(listed.PaymentId);
            if (dto.Price > remaining)
                return GenericResponse<GetListingDto>.Fail(
                    $"Як қисми пул аллакай баргаштааст, нарх аз {remaining:0.00} сомонӣ зиёд набошад", 409);

            var listing = new TicketListing { TicketId = dto.TicketId, SellerId = userId, Price = dto.Price };
            await _repository.AddAsync(listing);
            return GenericResponse<GetListingDto>.Ok(
                (await _repository.GetByIdAsync(listing.Id))!, "Билет ба бозор гузошта шуд", 201);
        });

    public Task<GenericResponse<GetTicketDto>> BuyAsync(int id, BuyTicketDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (_currentUser.UserId is not { } buyerId) return Fail("Аввал ба система дароед", 401);

            var listing = await _repository.GetByIdAsync(id);
            if (listing is null) return Fail("Эълон ёфт нашуд", 404);
            if (listing.SellerId == buyerId) return Fail("Билети худро харидан намешавад", 409);
            if (listing.StartsAt <= CloseTime) return Fail("Фурӯши ин билет тамом шуд", 409);

            await _ticketRepository.LockShowtimeAsync(listing.ShowtimeId);
            await _repository.LockTicketAsync(listing.TicketId);

            if (!await _repository.TrySellAsync(id, buyerId)) return Fail(await WhyClosedAsync(id), 409);
            var ticket = (await _ticketRepository.FindAsync(listing.TicketId))!;
            if (listing.Price > await _paymentRepository.LockRemainingAsync(ticket.PaymentId))
                return Fail("Ин эълон дастрас нест, қисми пули билет аллакай баргаштааст", 409);

            var charge = await _paymentFlow.ChargeAsync(new ChargeRequest(
                PaymentPurpose.TicketListing, id, listing.CinemaId, buyerId,
                listing.Price, PaymentMethod.TestCard, dto.TestCard));
            if (!charge.Success) return Fail(charge.Message, charge.StatusCode);

            var refund = await _paymentFlow.RefundAsync(
                ticket.PaymentId, listing.Price, $"Билети {ticket.Id} дар бозор фурӯхта шуд");
            if (!refund.Success) return Fail(refund.Message, refund.StatusCode);

            await _repository.GiveTicketAsync(
                ticket.Id, buyerId, charge.Data, listing.Price, CodeGenerator.TicketCode());
            await _repository.AddTransferAsync(new TicketTransfer
            {
                TicketId = ticket.Id, FromUserId = listing.SellerId, ToUserId = buyerId, Price = listing.Price
            });

            await _notificationService.SendAsync(listing.SellerId, "Билети шумо фурӯхта шуд",
                $"«{listing.MovieTitle}»: {listing.Price:0.00} сомонӣ баргашт");
            await _notificationService.SendAsync(buyerId, "Билет аз они шумост",
                $"«{listing.MovieTitle}», {AppTime.ToLocal(listing.StartsAt):dd.MM.yyyy HH:mm}");

            return GenericResponse<GetTicketDto>.Ok(
                (await _ticketRepository.GetByIdAsync(ticket.Id))!, "Билет харида шуд");
        });

    public Task<GenericResponse<bool>> CancelAsync(int id) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var listing = await _repository.GetByIdAsync(id);
            if (listing is null) return GenericResponse<bool>.Fail("Эълон ёфт нашуд", 404);
            if (listing.SellerId != _currentUser.UserId)
                return GenericResponse<bool>.Fail("Ин эълони шумо нест", 403);
            return await CloseAsync(listing, false)
                ? GenericResponse<bool>.Ok(true, "Эълон бекор шуд")
                : GenericResponse<bool>.Fail("Эълон аллакай баста аст", 409);
        });

    public Task<List<int>> GetExpiredIdsAsync() => _repository.GetExpiredIdsAsync(CloseTime);

    public Task<GenericResponse<bool>> ExpireAsync(int id) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var listing = await _repository.GetByIdAsync(id);
            if (listing is null || !await CloseAsync(listing, true))
                return GenericResponse<bool>.Fail("Эълон аллакай баста аст", 409);

            await _notificationService.SendAsync(listing.SellerId, "Билет фурӯхта нашуд",
                $"«{listing.MovieTitle}»: вақти фурӯш гузашт, билет боз фаъол аст");
            return GenericResponse<bool>.Ok(true);
        });

    private async Task<bool> CloseAsync(GetListingDto listing, bool expired)
    {
        await _repository.LockTicketAsync(listing.TicketId);
        if (!await _repository.TryCloseAsync(listing.Id, expired)) return false;
        await _repository.UnlistTicketAsync(listing.TicketId);
        return true;
    }

    private async Task<string> WhyClosedAsync(int id) => (await _repository.GetByIdAsync(id))?.Status switch
    {
        ListingStatus.Sold => "Билет аллакай фурӯхта шуд",
        ListingStatus.Cancelled => "Эълон бекор шудааст",
        ListingStatus.Expired => "Фурӯши ин билет тамом шуд",
        _ => "Эълон иваз шуд, аз нав кӯшиш кунед"
    };

    private static GenericResponse<GetTicketDto> Fail(string message, int statusCode) =>
        GenericResponse<GetTicketDto>.Fail(message, statusCode);
}

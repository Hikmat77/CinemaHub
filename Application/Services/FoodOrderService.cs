using Application.Common;
using Application.Contracts;
using Application.DTOs.FoodOrder;
using Application.DTOs.Payment;
using Application.Interfaces;
using Domain.Constants;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class FoodOrderService(
    IFoodOrderRepository repository,
    IProductRepository productRepository,
    IPaymentRepository paymentRepository,
    IPaymentFlow paymentFlow,
    INotificationService notificationService,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork) : IFoodOrderService
{
    private readonly IFoodOrderRepository _repository = repository;
    private readonly IProductRepository _productRepository = productRepository;
    private readonly IPaymentRepository _paymentRepository = paymentRepository;
    private readonly IPaymentFlow _paymentFlow = paymentFlow;
    private readonly INotificationService _notificationService = notificationService;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public async Task<GenericResponse<GetFoodOrderDto>> CreateAsync(CreateFoodOrderDto dto)
    {
        if (_currentUser.UserId is not { } userId) return Fail("Аввал ба система дароед", 401);
        if (!await _productRepository.CinemaIsActiveAsync(dto.CinemaId)) return Fail("Кинотеатр ёфт нашуд", 404);

        var products = (await _productRepository.GetByIdsAsync(dto.Items.Select(x => x.ProductId).ToList()))
            .Where(x => x.IsActive && x.CinemaId == dto.CinemaId).ToDictionary(x => x.Id);
        if (products.Count != dto.Items.Count) return Fail("Маҳсулот дар ин бар нест", 404);

        var missing = dto.Items.FirstOrDefault(x => products[x.ProductId].Stock < x.Quantity);
        if (missing is not null) return Fail($"«{products[missing.ProductId].Name}» намерасад", 409);

        var order = new FoodOrder
        {
            CinemaId = dto.CinemaId,
            UserId = IsBarStaff(dto.CinemaId) ? null : userId,
            PickupCode = CodeGenerator.PickupCode(),
            Total = dto.Items.Sum(x => products[x.ProductId].Price * x.Quantity),
            Items = dto.Items.Select(x => new FoodOrderItem
            {
                ProductId = x.ProductId, Quantity = x.Quantity, Price = products[x.ProductId].Price
            }).ToList()
        };
        await _repository.AddAsync(order);
        return await OkAsync(order.Id, "Фармоиш қабул шуд, акнун пардохт кунед", 201);
    }

    public Task<GenericResponse<GetFoodOrderDto>> PayAsync(int id, PayDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var order = await _repository.GetByIdAsync(id);
            if (order is null) return Fail("Фармоиш ёфт нашуд", 404);
            if (!IsOwner(order) && !IsBarStaff(order.CinemaId)) return Fail("Ин фармоиши шумо нест", 403);
            if (!await _repository.TryChangeStatusAsync(id, FoodOrderStatus.New, FoodOrderStatus.Paid))
                return Fail("Ин фармоишро пардохтан намешавад", 409);

            foreach (var item in order.Items.OrderBy(x => x.ProductId))
                if (!await _repository.TryTakeStockAsync(item.ProductId, item.Quantity))
                    return Fail($"«{item.Name}» намерасад", 409);

            var charge = await _paymentFlow.ChargeAsync(new ChargeRequest(
                PaymentPurpose.FoodOrder, id, order.CinemaId, order.UserId, order.Total, dto.Method, dto.TestCard));
            if (!charge.Success) return Fail(charge.Message, charge.StatusCode);

            var paid = (await _repository.GetByIdAsync(id))!;
            return GenericResponse<GetFoodOrderDto>.Ok(IsOwner(paid) ? paid : HideCode(paid), "Пардохт қабул шуд");
        });

    public async Task<GenericResponse<List<GetFoodOrderDto>>> GetMyAsync()
    {
        if (_currentUser.UserId is not { } userId)
            return GenericResponse<List<GetFoodOrderDto>>.Fail("Аввал ба система дароед", 401);
        return GenericResponse<List<GetFoodOrderDto>>.Ok(await _repository.GetMyAsync(userId));
    }

    public async Task<GenericResponse<List<GetFoodOrderDto>>> GetByCinemaAsync(int cinemaId)
    {
        if (!IsBarStaff(cinemaId)) return GenericResponse<List<GetFoodOrderDto>>.Fail("Ин филиали шумо нест", 403);

        var orders = await _repository.GetByCinemaAsync(cinemaId);
        return GenericResponse<List<GetFoodOrderDto>>.Ok(orders.Select(HideCode).ToList());
    }

    public Task<GenericResponse<GetFoodOrderDto>> ChangeStatusAsync(int id, UpdateFoodOrderStatusDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var order = await _repository.GetByIdAsync(id);
            if (order is null) return Fail("Фармоиш ёфт нашуд", 404);

            var isStaff = IsBarStaff(order.CinemaId);
            var ownerCancels = IsOwner(order) && dto.Status == FoodOrderStatus.Cancelled &&
                order.Status == FoodOrderStatus.New;
            if (!isStaff && !ownerCancels) return Fail("Шумо ин корро карда наметавонед", 403);

            var allowed = (order.Status, dto.Status) is
                (FoodOrderStatus.Paid, FoodOrderStatus.Ready) or
                (FoodOrderStatus.Ready, FoodOrderStatus.PickedUp) or
                (FoodOrderStatus.New, FoodOrderStatus.Cancelled) or
                (FoodOrderStatus.Paid, FoodOrderStatus.Cancelled);
            if (!allowed) return Fail($"Аз {order.Status} ба {dto.Status} гузаштан намешавад", 409);
            if (dto.Status == FoodOrderStatus.PickedUp &&
                !string.Equals(dto.PickupCode?.Trim(), order.PickupCode, StringComparison.OrdinalIgnoreCase))
                return Fail("Коди фармоиш нодуруст аст", 400);

            if (!await _repository.TryChangeStatusAsync(id, order.Status, dto.Status))
                return Fail("Фармоиш иваз шуд, аз нав кӯшиш кунед", 409);

            if (order.Status == FoodOrderStatus.Paid && dto.Status == FoodOrderStatus.Cancelled)
            {
                await _repository.ReturnStockAsync(id);
                var refunded = await RefundAsync(id);
                if (!refunded.Success) return Fail(refunded.Message, refunded.StatusCode);
            }

            await NotifyAsync(order, dto.Status);
            var result = (await _repository.GetByIdAsync(id))!;
            return GenericResponse<GetFoodOrderDto>.Ok(isStaff ? HideCode(result) : result, "Ҳолат иваз шуд");
        });

    private async Task<GenericResponse<int>> RefundAsync(int orderId)
    {
        var paymentId = await _repository.GetPaymentIdAsync(orderId);
        if (paymentId is null) return GenericResponse<int>.Fail("Пардохт ёфт нашуд", 409);

        var remaining = await _paymentRepository.LockRemainingAsync(paymentId.Value);
        return remaining > 0
            ? await _paymentFlow.RefundAsync(paymentId.Value, remaining, $"Фармоиши бари {orderId} бекор шуд")
            : GenericResponse<int>.Ok(0);
    }

    private async Task NotifyAsync(GetFoodOrderDto order, FoodOrderStatus status)
    {
        if (order.UserId is null) return;
        if (status == FoodOrderStatus.Ready)
            await _notificationService.SendAsync(order.UserId.Value, "Фармоиш тайёр аст",
                $"Коди гирифтан: {order.PickupCode}");
        if (status == FoodOrderStatus.Cancelled && !IsOwner(order))
            await _notificationService.SendAsync(order.UserId.Value, "Фармоиш бекор шуд",
                order.Status == FoodOrderStatus.Paid ? "Пул баргашт" : "Фармоиши бар бекор шуд");
    }

    private bool IsOwner(GetFoodOrderDto order) =>
        order.UserId is not null && order.UserId == _currentUser.UserId;

    private bool IsBarStaff(int cinemaId) =>
        _currentUser.CanManageCinema(cinemaId) &&
        (_currentUser.IsInRole(Roles.BarEmployee) || Roles.Managers.Split(',').Any(_currentUser.IsInRole));

    private static GetFoodOrderDto HideCode(GetFoodOrderDto order) =>
        order.UserId is null ? order : order with { PickupCode = null };

    private async Task<GenericResponse<GetFoodOrderDto>> OkAsync(int id, string message, int statusCode = 200) =>
        GenericResponse<GetFoodOrderDto>.Ok((await _repository.GetByIdAsync(id))!, message, statusCode);

    private static GenericResponse<GetFoodOrderDto> Fail(string message, int statusCode) =>
        GenericResponse<GetFoodOrderDto>.Fail(message, statusCode);
}

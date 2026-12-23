using Domain.Enums;

namespace Application.DTOs.FoodOrder;

public record GetFoodOrderDto(
    int Id,
    int CinemaId,
    string CinemaName,
    int? UserId,
    string? PickupCode,
    decimal Total,
    FoodOrderStatus Status,
    DateTime CreatedAt,
    List<GetFoodOrderItemDto> Items);

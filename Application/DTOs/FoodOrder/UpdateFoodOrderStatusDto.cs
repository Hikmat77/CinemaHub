using Domain.Enums;

namespace Application.DTOs.FoodOrder;

public record UpdateFoodOrderStatusDto(FoodOrderStatus Status, string? PickupCode);

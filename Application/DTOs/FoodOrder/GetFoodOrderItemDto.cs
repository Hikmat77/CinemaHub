namespace Application.DTOs.FoodOrder;

public record GetFoodOrderItemDto(int ProductId, string Name, int Quantity, decimal Price);

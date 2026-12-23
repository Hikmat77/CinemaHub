namespace Application.DTOs.FoodOrder;

public record CreateFoodOrderDto(int CinemaId, List<FoodOrderLineDto> Items);

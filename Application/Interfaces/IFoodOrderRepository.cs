using Application.DTOs.FoodOrder;
using Domain.Entities;
using Domain.Enums;

namespace Application.Interfaces;

public interface IFoodOrderRepository
{
    Task AddAsync(FoodOrder order);
    Task<GetFoodOrderDto?> GetByIdAsync(int id);
    Task<List<GetFoodOrderDto>> GetMyAsync(int userId);
    Task<List<GetFoodOrderDto>> GetByCinemaAsync(int cinemaId);

    Task<bool> TryChangeStatusAsync(int id, FoodOrderStatus from, FoodOrderStatus to);
    Task<bool> TryTakeStockAsync(int productId, int quantity);
    Task ReturnStockAsync(int orderId);
    Task<int?> GetPaymentIdAsync(int orderId);
}

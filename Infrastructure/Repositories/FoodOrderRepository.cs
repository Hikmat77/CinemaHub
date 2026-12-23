using Application.DTOs.FoodOrder;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class FoodOrderRepository(AppDbContext context) : IFoodOrderRepository
{
    private const int MaxOrders = 100;

    private readonly AppDbContext _context = context;

    public async Task AddAsync(FoodOrder order)
    {
        _context.FoodOrders.Add(order);
        await _context.SaveChangesAsync();
    }

    public Task<GetFoodOrderDto?> GetByIdAsync(int id) =>
        ToDto(_context.FoodOrders.Where(x => x.Id == id)).FirstOrDefaultAsync();

    public Task<List<GetFoodOrderDto>> GetMyAsync(int userId) =>
        ToDto(_context.FoodOrders.Where(x => x.UserId == userId)
            .OrderByDescending(x => x.Id).Take(MaxOrders)).ToListAsync();

    public Task<List<GetFoodOrderDto>> GetByCinemaAsync(int cinemaId) =>
        ToDto(_context.FoodOrders.Where(x => x.CinemaId == cinemaId)
            .OrderBy(x => x.Status == FoodOrderStatus.Paid || x.Status == FoodOrderStatus.Ready ? 0 : 1)
            .ThenByDescending(x => x.Id).Take(MaxOrders)).ToListAsync();

    public async Task<bool> TryChangeStatusAsync(int id, FoodOrderStatus from, FoodOrderStatus to) =>
        await _context.FoodOrders.Where(x => x.Id == id && x.Status == from)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, to)) > 0;

    public async Task<bool> TryTakeStockAsync(int productId, int quantity) =>
        await _context.Products.Where(x => x.Id == productId && x.IsActive && x.Stock >= quantity)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Stock, x => x.Stock - quantity)) > 0;

    public async Task ReturnStockAsync(int orderId)
    {
        var items = await _context.FoodOrderItems.AsNoTracking()
            .Where(x => x.FoodOrderId == orderId).OrderBy(x => x.ProductId).ToListAsync();
        foreach (var item in items)
            await _context.Products.Where(x => x.Id == item.ProductId)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.Stock, x => x.Stock + item.Quantity));
    }

    public Task<int?> GetPaymentIdAsync(int orderId) =>
        _context.Payments.Where(x => x.Purpose == PaymentPurpose.FoodOrder && x.ReferenceId == orderId)
            .Select(x => (int?)x.Id).FirstOrDefaultAsync();

    private static IQueryable<GetFoodOrderDto> ToDto(IQueryable<FoodOrder> query) =>
        query.AsNoTracking().Select(x => new GetFoodOrderDto(
            x.Id, x.CinemaId, x.Cinema.Name, x.UserId, x.PickupCode, x.Total, x.Status, x.CreatedAt,
            x.Items.OrderBy(i => i.Id)
                .Select(i => new GetFoodOrderItemDto(i.ProductId, i.Product.Name, i.Quantity, i.Price)).ToList()));
}

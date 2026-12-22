using Domain.Common;

namespace Domain.Entities;

public class FoodOrderItem : BaseEntity
{
    public int FoodOrderId { get; set; }
    public FoodOrder FoodOrder { get; set; } = null!;
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public int Quantity { get; set; }
    public decimal Price { get; set; }
}

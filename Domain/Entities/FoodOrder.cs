using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class FoodOrder : BaseEntity
{
    public int CinemaId { get; set; }
    public Cinema Cinema { get; set; } = null!;
    public int? UserId { get; set; }
    public AppUser? User { get; set; }
    public string PickupCode { get; set; } = string.Empty;
    public decimal Total { get; set; }
    public FoodOrderStatus Status { get; set; } = FoodOrderStatus.New;
    public List<FoodOrderItem> Items { get; set; } = new();
}

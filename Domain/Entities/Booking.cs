using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class Booking : BaseEntity
{
    public int ShowtimeId { get; set; }
    public Showtime Showtime { get; set; } = null!;
    public int? UserId { get; set; }
    public AppUser? User { get; set; }
    public int? CashierUserId { get; set; }
    public AppUser? CashierUser { get; set; }
    public int? RoomId { get; set; }
    public Room? Room { get; set; }
    public BookingStatus Status { get; set; } = BookingStatus.Pending;
    public DateTime? ExpiresAt { get; set; }
    public decimal TotalPrice { get; set; }
    public decimal PromoDiscount { get; set; }
    public decimal BonusUsed { get; set; }
    public decimal FinalPrice { get; set; }
    public List<BookingSeat> Seats { get; set; } = new();
}

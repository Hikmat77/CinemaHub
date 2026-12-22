using Domain.Common;

namespace Domain.Entities;

public class PromoCodeUsage : BaseEntity
{
    public int PromoCodeId { get; set; }
    public PromoCode PromoCode { get; set; } = null!;
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public int BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
}

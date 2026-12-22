using Domain.Common;

namespace Domain.Entities;

public class BookingViolation : BaseEntity
{
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public int BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
}

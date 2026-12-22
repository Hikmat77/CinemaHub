using Domain.Common;

namespace Domain.Entities;

public class BookingSeat : BaseEntity
{
    public int BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public int ShowtimeId { get; set; }
    public Showtime Showtime { get; set; } = null!;
    public int SeatId { get; set; }
    public Seat Seat { get; set; } = null!;
    public decimal Price { get; set; }
    public bool IsActive { get; set; } = true;
}

using Application.Common;
using Domain.Enums;

namespace Application.DTOs.Booking;

public class BookingFilter : PagedFilter
{
    public int? ShowtimeId { get; set; }
    public BookingStatus? Status { get; set; }
}

using Application.Common;

namespace Application.DTOs.Payment;

public class PaymentFilter : PagedFilter
{
    public int? CinemaId { get; set; }
    public DateOnly? From { get; set; }
    public DateOnly? To { get; set; }
}

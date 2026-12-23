using Application.Common;

namespace Application.DTOs.Payment;

public class PaymentFilter : PagedFilter
{
    public int? CinemaId { get; set; }
    public DateOnly? From { get; set; }       // рӯзи Душанбе
    public DateOnly? To { get; set; }         // худи ҳамин рӯз ҳам дохил аст
}

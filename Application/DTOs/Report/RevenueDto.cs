namespace Application.DTOs.Report;

public record RevenueDto(
    DateOnly From, DateOnly To, decimal Paid, decimal Refunded, decimal Net, List<RevenueDayDto> Days);

public class RevenueDayDto
{
    public DateOnly Date { get; set; }
    public decimal Paid { get; set; }
    public decimal Refunded { get; set; }
    public decimal Net => Paid - Refunded;
}

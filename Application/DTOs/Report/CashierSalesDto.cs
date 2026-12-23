namespace Application.DTOs.Report;

public class CashierSalesDto
{
    public int CashierUserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public int Bookings { get; set; }
    public decimal Paid { get; set; }
    public decimal Refunded { get; set; }
    public decimal Net => Paid - Refunded;
}

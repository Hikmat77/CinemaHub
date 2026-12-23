namespace Application.DTOs.Report;

public class ReportFilter
{
    public DateOnly? From { get; set; }
    public DateOnly? To { get; set; }
    public int? CinemaId { get; set; }
}

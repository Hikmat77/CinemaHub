namespace Application.DTOs.Report;

public class TopMovieDto
{
    public int MovieId { get; set; }
    public string Title { get; set; } = string.Empty;
    public int TicketsSold { get; set; }
    public decimal Revenue { get; set; }
}

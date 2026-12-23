using Application.Common;

namespace Application.DTOs.Showtime;

public class ShowtimeFilter : PagedFilter
{
    public int? CinemaId { get; set; }
    public int? MovieId { get; set; }
    public DateOnly? Date { get; set; } // рӯз бо вақти Душанбе
}

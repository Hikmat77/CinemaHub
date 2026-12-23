namespace Application.DTOs.Report;

public class OccupancyDto
{
    public int HallId { get; set; }
    public string HallName { get; set; } = string.Empty;
    public string CinemaName { get; set; } = string.Empty;
    public int Showtimes { get; set; }
    public int TotalSeats { get; set; }
    public int SoldSeats { get; set; }
    public decimal Percent => TotalSeats == 0 ? 0 : Math.Round(SoldSeats * 100m / TotalSeats, 1);
}

using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class ScreeningRequest : BaseEntity
{
    public int MovieId { get; set; }
    public Movie Movie { get; set; } = null!;
    public int CinemaId { get; set; }
    public Cinema Cinema { get; set; } = null!;
    public int CreatedByUserId { get; set; }
    public AppUser CreatedByUser { get; set; } = null!;
    public DateTime StartsAt { get; set; }
    public int? HallId { get; set; }
    public Hall? Hall { get; set; }
    public decimal? PricePerSeat { get; set; }
    public int? MinSeats { get; set; }
    public DateTime? Deadline { get; set; }
    public int CollectedSeats { get; set; }
    public ScreeningStatus Status { get; set; } = ScreeningStatus.Proposed;
    public int? ShowtimeId { get; set; }
    public Showtime? Showtime { get; set; }
}

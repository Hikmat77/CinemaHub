using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class Showtime : BaseEntity
{
    public int MovieId { get; set; }
    public Movie Movie { get; set; } = null!;
    public int HallId { get; set; }
    public Hall Hall { get; set; } = null!;
    public DateTime StartsAt { get; set; }
    public DateTime EndsAt { get; set; }
    public decimal BasePrice { get; set; }
    public int DiscountPercent { get; set; }
    public ShowtimeStatus Status { get; set; } = ShowtimeStatus.Scheduled;
}

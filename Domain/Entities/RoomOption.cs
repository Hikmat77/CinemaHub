using Domain.Common;

namespace Domain.Entities;

public class RoomOption : BaseEntity
{
    public int RoomId { get; set; }
    public Room Room { get; set; } = null!;
    public int ShowtimeId { get; set; }
    public Showtime Showtime { get; set; } = null!;
}

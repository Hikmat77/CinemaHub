using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class WaitlistEntry : BaseEntity
{
    public int ShowtimeId { get; set; }
    public Showtime Showtime { get; set; } = null!;
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public WaitlistStatus Status { get; set; } = WaitlistStatus.Waiting;
}

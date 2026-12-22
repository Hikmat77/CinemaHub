using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class Room : BaseEntity
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public int OwnerId { get; set; }
    public AppUser Owner { get; set; } = null!;
    public RoomStatus Status { get; set; } = RoomStatus.Voting;
    public int? SelectedShowtimeId { get; set; }
    public Showtime? SelectedShowtime { get; set; }
    public List<RoomMember> Members { get; set; } = new();
    public List<RoomOption> Options { get; set; } = new();
}

using Domain.Common;

namespace Domain.Entities;

public class RoomMember : BaseEntity
{
    public int RoomId { get; set; }
    public Room Room { get; set; } = null!;
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
}

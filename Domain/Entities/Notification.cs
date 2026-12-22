using Domain.Common;

namespace Domain.Entities;

public class Notification : BaseEntity
{
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public bool IsRead { get; set; }
}

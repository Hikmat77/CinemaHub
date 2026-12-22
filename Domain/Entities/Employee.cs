using Domain.Common;

namespace Domain.Entities;

public class Employee : BaseEntity
{
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public int CinemaId { get; set; }
    public Cinema Cinema { get; set; } = null!;
    public string Position { get; set; } = string.Empty;
    public DateOnly HiredAt { get; set; }
    public bool IsActive { get; set; } = true;
}

using Domain.Common;

namespace Domain.Entities;

public class Review : BaseEntity
{
    public int MovieId { get; set; }
    public Movie Movie { get; set; } = null!;
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public int Score { get; set; }
    public string? Text { get; set; }
}

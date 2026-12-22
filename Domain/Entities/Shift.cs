using Domain.Common;

namespace Domain.Entities;

public class Shift : BaseEntity
{
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;
    public DateTime StartsAt { get; set; }
    public DateTime EndsAt { get; set; }
    public string? Comment { get; set; }
}

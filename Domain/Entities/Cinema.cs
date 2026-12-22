using Domain.Common;

namespace Domain.Entities;

public class Cinema : BaseEntity
{
    public int CityId { get; set; }
    public City City { get; set; } = null!;
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public TimeOnly OpensAt { get; set; }
    public TimeOnly ClosesAt { get; set; }
    public bool IsActive { get; set; } = true;
    public List<Hall> Halls { get; set; } = new();
}

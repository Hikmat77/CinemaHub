using Domain.Common;

namespace Domain.Entities;

public class City : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public List<Cinema> Cinemas { get; set; } = new();
}

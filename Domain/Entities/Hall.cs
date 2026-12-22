using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class Hall : BaseEntity
{
    public int CinemaId { get; set; }
    public Cinema Cinema { get; set; } = null!;
    public string Name { get; set; } = string.Empty;
    public HallType Type { get; set; }
    public int RowsCount { get; set; }
    public int SeatsPerRow { get; set; }
    public bool IsActive { get; set; } = true;
    public List<Seat> Seats { get; set; } = new();
}

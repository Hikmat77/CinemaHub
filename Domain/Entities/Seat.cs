using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class Seat : BaseEntity
{
    public int HallId { get; set; }
    public Hall Hall { get; set; } = null!;
    public int Row { get; set; }
    public int Number { get; set; }
    public SeatType Type { get; set; }
    public bool IsBroken { get; set; }
}

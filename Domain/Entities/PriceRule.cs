using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class PriceRule : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public int? CinemaId { get; set; }
    public Cinema? Cinema { get; set; }
    public WeekDays Days { get; set; }
    public TimeOnly? FromTime { get; set; }
    public TimeOnly? ToTime { get; set; }
    public SeatType? SeatType { get; set; }
    public int Percent { get; set; }
    public bool IsActive { get; set; } = true;
}

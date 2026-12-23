using Application.Common;

namespace Application.DTOs.Shift;

public class ShiftFilter : PagedFilter
{
    public int? EmployeeId { get; set; }
    public DateOnly? From { get; set; }
    public DateOnly? To { get; set; }
}

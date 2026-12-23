using Application.Common;

namespace Application.DTOs.Employee;

public class EmployeeFilter : PagedFilter
{
    public int? CinemaId { get; set; }
}

using Application.Common;
using Domain.Enums;

namespace Application.DTOs.Screening;

public class ScreeningFilter : PagedFilter
{
    public ScreeningStatus? Status { get; set; }
    public int? CinemaId { get; set; }
}

using Application.DTOs.Report;

namespace Application.Interfaces;

public interface IDailyReportRepository
{
    Task<List<AdminEmailDto>> GetAdminsAsync();
}

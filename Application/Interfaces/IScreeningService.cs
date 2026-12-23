using Application.Common;
using Application.DTOs.Screening;

namespace Application.Interfaces;

public interface IScreeningService
{
    Task<PagedResponse<GetScreeningDto>> GetAllAsync(ScreeningFilter filter);
    Task<GenericResponse<GetScreeningDto>> GetByIdAsync(int id);
    Task<GenericResponse<List<GetPledgeDto>>> GetMyPledgesAsync();
    Task<GenericResponse<GetScreeningDto>> ProposeAsync(ProposeScreeningDto dto);
    Task<GenericResponse<GetScreeningDto>> ApproveAsync(int id, ApproveScreeningDto dto);
    Task<GenericResponse<GetScreeningDto>> RejectAsync(int id);
    Task<GenericResponse<GetPledgeDto>> PledgeAsync(int id, CreatePledgeDto dto);
    Task<List<int>> GetExpiredIdsAsync();
    Task<GenericResponse<bool>> ExpireAsync(int id);
}

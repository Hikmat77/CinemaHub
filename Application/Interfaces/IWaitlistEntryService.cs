using Application.Common;
using Application.DTOs.Waitlist;

namespace Application.Interfaces;

public interface IWaitlistEntryService
{
    Task<GenericResponse<List<GetWaitlistEntryDto>>> GetMyAsync();
    Task<GenericResponse<GetWaitlistEntryDto>> JoinAsync(JoinWaitlistDto dto);
    Task<GenericResponse<bool>> LeaveAsync(int id);
}

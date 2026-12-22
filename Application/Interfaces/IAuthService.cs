using Application.Common;
using Application.DTOs.Auth;

namespace Application.Interfaces;

public interface IAuthService
{
    Task<GenericResponse<LoginResultDto>> LoginAsync(LoginDto dto);
    Task<GenericResponse<GetMeDto>> GetMeAsync();
}

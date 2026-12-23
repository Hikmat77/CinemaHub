using Application.Common;
using Application.DTOs.Auth;

namespace Application.Interfaces;

public interface IAuthService
{
    Task<GenericResponse<LoginResultDto>> LoginAsync(LoginDto dto);
    Task<GenericResponse<GetMeDto>> GetMeAsync();
    Task<GenericResponse<GetMeDto>> RegisterAsync(RegisterDto dto);
    Task<GenericResponse<LoginResultDto>> RefreshAsync(RefreshTokenDto dto);
    Task<GenericResponse<bool>> LogoutAsync(RefreshTokenDto dto);
    Task<GenericResponse<bool>> ChangePasswordAsync(ChangePasswordDto dto);
    Task<GenericResponse<bool>> ForgotPasswordAsync(ForgotPasswordDto dto);
    Task<GenericResponse<bool>> ResetPasswordAsync(ResetPasswordDto dto);
}

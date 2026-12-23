using Application.DTOs.Auth;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class AuthController(IAuthService service) : BaseController
{
    private readonly IAuthService _service = service;

    [HttpPost("login"), AllowAnonymous]
    public async Task<IActionResult> Login(LoginDto dto) => Result(await _service.LoginAsync(dto));

    [HttpPost("register"), AllowAnonymous]
    public async Task<IActionResult> Register(RegisterDto dto) => Result(await _service.RegisterAsync(dto));

    [HttpPost("refresh"), AllowAnonymous]
    public async Task<IActionResult> Refresh(RefreshTokenDto dto) => Result(await _service.RefreshAsync(dto));

    [HttpPost("logout"), AllowAnonymous]
    public async Task<IActionResult> Logout(RefreshTokenDto dto) => Result(await _service.LogoutAsync(dto));

    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordDto dto) =>
        Result(await _service.ChangePasswordAsync(dto));

    [HttpPost("forgot-password"), AllowAnonymous]
    public async Task<IActionResult> ForgotPassword(ForgotPasswordDto dto) =>
        Result(await _service.ForgotPasswordAsync(dto));

    [HttpPost("reset-password"), AllowAnonymous]
    public async Task<IActionResult> ResetPassword(ResetPasswordDto dto) =>
        Result(await _service.ResetPasswordAsync(dto));

    [HttpGet("me")]
    public async Task<IActionResult> Me() => Result(await _service.GetMeAsync());
}

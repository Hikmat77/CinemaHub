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

    [HttpGet("me")]
    public async Task<IActionResult> Me() => Result(await _service.GetMeAsync());
}

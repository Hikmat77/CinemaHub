using Application.Common;
using Application.Contracts;
using Application.DTOs.Auth;
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Auth;

public class AuthService(
    UserManager<AppUser> userManager,
    AppDbContext context,
    JwtTokenService tokenService,
    ICurrentUser currentUser) : IAuthService
{
    private readonly UserManager<AppUser> _userManager = userManager;
    private readonly AppDbContext _context = context;
    private readonly JwtTokenService _tokenService = tokenService;
    private readonly ICurrentUser _currentUser = currentUser;

    public async Task<GenericResponse<LoginResultDto>> LoginAsync(LoginDto dto)
    {
        var user = await _userManager.FindByEmailAsync(dto.Email.Trim());
        if (user is null) return GenericResponse<LoginResultDto>.Fail("Email ё парол нодуруст аст", 401);

        if (await _userManager.IsLockedOutAsync(user))
            return GenericResponse<LoginResultDto>.Fail("Кӯшиши зиёд шуд. Баъди 5 дақиқа такрор кунед", 423);

        if (!await _userManager.CheckPasswordAsync(user, dto.Password))
        {
            await _userManager.AccessFailedAsync(user);
            return GenericResponse<LoginResultDto>.Fail("Email ё парол нодуруст аст", 401);
        }

        if (!user.IsActive) return GenericResponse<LoginResultDto>.Fail("Аккаунт баста аст", 403);

        await _userManager.ResetAccessFailedCountAsync(user);

        var roles = await _userManager.GetRolesAsync(user);
        var token = _tokenService.Create(user, roles, await GetCinemaIdAsync(user.Id));
        return GenericResponse<LoginResultDto>.Ok(token, "Хуш омадед");
    }

    public async Task<GenericResponse<GetMeDto>> GetMeAsync()
    {
        var user = await _userManager.FindByIdAsync(_currentUser.UserId?.ToString() ?? string.Empty);
        if (user is null || !user.IsActive) return GenericResponse<GetMeDto>.Fail("Аз нав ворид шавед", 401);

        var roles = await _userManager.GetRolesAsync(user);
        var cinemaId = await GetCinemaIdAsync(user.Id);
        return GenericResponse<GetMeDto>.Ok(
            new GetMeDto(user.Id, user.FullName, user.Email ?? string.Empty, roles.ToList(), cinemaId));
    }

    private Task<int?> GetCinemaIdAsync(int userId) =>
        _context.Employees
            .Where(x => x.UserId == userId && x.IsActive)
            .Select(x => (int?)x.CinemaId)
            .FirstOrDefaultAsync();
}

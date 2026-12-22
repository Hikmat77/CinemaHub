using Application.Common;
using Application.Contracts;
using Application.DTOs.Auth;
using Application.Interfaces;
using Domain.Constants;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Auth;

public class AuthService(
    UserManager<AppUser> userManager,
    AppDbContext context,
    JwtTokenService tokenService,
    RefreshTokenService refreshTokens,
    IUnitOfWork unitOfWork,
    IEmailQueue emailQueue,
    ICurrentUser currentUser) : IAuthService
{
    private readonly UserManager<AppUser> _userManager = userManager;
    private readonly AppDbContext _context = context;
    private readonly JwtTokenService _tokenService = tokenService;
    private readonly RefreshTokenService _refreshTokens = refreshTokens;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;
    private readonly IEmailQueue _emailQueue = emailQueue;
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

        var reset = await _userManager.ResetAccessFailedCountAsync(user);
        if (!reset.Succeeded) return GenericResponse<LoginResultDto>.Fail("Лутфан бори дигар кӯшиш кунед", 409);

        return GenericResponse<LoginResultDto>.Ok(await CreateTokensAsync(user), "Хуш омадед");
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

    public Task<GenericResponse<GetMeDto>> RegisterAsync(RegisterDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var email = dto.Email.Trim();
            var user = new AppUser
            {
                UserName = email,
                Email = email,
                FullName = dto.FullName.Trim(),
                BirthDate = dto.BirthDate
            };

            var result = await _userManager.CreateAsync(user, dto.Password);
            if (result.Errors.Any(x => x.Code is "DuplicateEmail" or "DuplicateUserName"))
                return GenericResponse<GetMeDto>.Fail("Чунин email аллакай ҳаст", 409);
            if (!result.Succeeded) return GenericResponse<GetMeDto>.Fail("Email ё парол нодуруст аст");

            var roleResult = await _userManager.AddToRoleAsync(user, Roles.Customer);
            if (!roleResult.Succeeded) return GenericResponse<GetMeDto>.Fail("Нақш дода нашуд", 500);

            await _emailQueue.EnqueueAsync(email, "Хуш омадед ба CinemaHub",
                $"Салом, {user.FullName}!\n\nАккаунти шумо дар CinemaHub сохта шуд. Тамошои хуш!");

            return GenericResponse<GetMeDto>.Ok(
                new GetMeDto(user.Id, user.FullName, email, [Roles.Customer], null), "Аккаунт сохта шуд", 201);
        });

    public Task<GenericResponse<LoginResultDto>> RefreshAsync(RefreshTokenDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var user = await _refreshTokens.LockOwnerAsync(dto.RefreshToken);
            if (user is null || !user.IsActive || !await _refreshTokens.RevokeAsync(dto.RefreshToken))
                return GenericResponse<LoginResultDto>.Fail("Аз нав ворид шавед", 401);

            return GenericResponse<LoginResultDto>.Ok(await CreateTokensAsync(user));
        });

    public async Task<GenericResponse<bool>> LogoutAsync(RefreshTokenDto dto)
    {
        await _refreshTokens.RevokeAsync(dto.RefreshToken);
        return GenericResponse<bool>.Ok(true, "Шумо баромадед");
    }

    public async Task<GenericResponse<bool>> ChangePasswordAsync(ChangePasswordDto dto)
    {
        var user = await _userManager.FindByIdAsync(_currentUser.UserId?.ToString() ?? string.Empty);
        if (user is null || !user.IsActive) return GenericResponse<bool>.Fail("Аз нав ворид шавед", 401);

        if (await _userManager.IsLockedOutAsync(user))
            return GenericResponse<bool>.Fail("Кӯшиши зиёд шуд. Баъди 5 дақиқа такрор кунед", 423);

        if (!await _userManager.CheckPasswordAsync(user, dto.CurrentPassword))
        {
            await _userManager.AccessFailedAsync(user);
            return GenericResponse<bool>.Fail("Пароли ҳозира нодуруст аст");
        }

        return await _unitOfWork.ExecuteAsync(async () =>
        {
            var result = await _userManager.ChangePasswordAsync(user, dto.CurrentPassword, dto.NewPassword);
            if (!result.Succeeded) return GenericResponse<bool>.Fail("Парол иваз нашуд. Бори дигар кӯшиш кунед", 409);

            await _refreshTokens.RevokeAllAsync(user.Id);
            return GenericResponse<bool>.Ok(true, "Парол иваз шуд. Аз нав ворид шавед");
        });
    }

    public async Task<GenericResponse<bool>> ForgotPasswordAsync(ForgotPasswordDto dto)
    {
        var user = await _userManager.FindByEmailAsync(dto.Email.Trim());
        if (user is { IsActive: true, Email: not null })
        {
            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            await _emailQueue.EnqueueAsync(user.Email, "Барқарор кардани парол",
                $"Рамзи барқарорсозӣ (1 соат кор мекунад):\n\n{token}\n\nАгар ин шумо набошед, мактубро нодида гиред.");
        }

        return GenericResponse<bool>.Ok(true, "Агар чунин email бошад, ба он мактуб меравад");
    }

    public Task<GenericResponse<bool>> ResetPasswordAsync(ResetPasswordDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            const string error = "Рамзи барқарорсозӣ нодуруст ё кӯҳна аст";

            var user = await _userManager.FindByEmailAsync(dto.Email.Trim());
            if (user is null || !user.IsActive) return GenericResponse<bool>.Fail(error);

            var result = await _userManager.ResetPasswordAsync(user, dto.Token.Trim(), dto.NewPassword);
            if (!result.Succeeded) return GenericResponse<bool>.Fail(error);

            await _refreshTokens.RevokeAllAsync(user.Id);
            return GenericResponse<bool>.Ok(true, "Парол иваз шуд. Аз нав ворид шавед");
        });

    private async Task<LoginResultDto> CreateTokensAsync(AppUser user)
    {
        var roles = await _userManager.GetRolesAsync(user);
        var cinemaId = await GetCinemaIdAsync(user.Id);
        var refreshToken = await _refreshTokens.CreateAsync(user.Id);
        return _tokenService.Create(user, roles, cinemaId, refreshToken);
    }

    private Task<int?> GetCinemaIdAsync(int userId) =>
        _context.Employees
            .Where(x => x.UserId == userId && x.IsActive)
            .Select(x => (int?)x.CinemaId)
            .FirstOrDefaultAsync();
}

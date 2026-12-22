using System.Security.Claims;
using Application.Contracts;
using Domain.Constants;
using Microsoft.AspNetCore.Http;

namespace Infrastructure.Auth;

public class CurrentUser(IHttpContextAccessor accessor) : ICurrentUser
{
    private readonly IHttpContextAccessor _accessor = accessor;

    private ClaimsPrincipal? Principal => _accessor.HttpContext?.User;

    public int? UserId => GetInt(AppClaims.UserId);
    public int? CinemaId => GetInt(AppClaims.CinemaId);

    public bool IsInRole(string role) => Principal?.IsInRole(role) ?? false;

    public bool CanManageCinema(int cinemaId) => IsInRole(Roles.SuperAdmin) || CinemaId == cinemaId;

    private int? GetInt(string claimType) =>
        int.TryParse(Principal?.FindFirstValue(claimType), out var value) ? value : null;
}

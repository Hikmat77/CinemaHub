using System.Security.Claims;
using System.Text;
using Application.DTOs.Auth;
using Domain.Entities;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Infrastructure.Auth;

public class JwtTokenService(IOptions<JwtSettings> options)
{
    private readonly JwtSettings _settings = options.Value;

    public LoginResultDto Create(AppUser user, IEnumerable<string> roles, int? cinemaId, string refreshToken)
    {
        var claims = new List<Claim>
        {
            new(AppClaims.UserId, user.Id.ToString()),
            new(AppClaims.Email, user.Email ?? string.Empty),
            new(AppClaims.Name, user.FullName)
        };
        claims.AddRange(roles.Select(x => new Claim(AppClaims.Role, x)));
        if (cinemaId is not null) claims.Add(new Claim(AppClaims.CinemaId, cinemaId.Value.ToString()));

        var expiresAt = DateTime.UtcNow.AddMinutes(_settings.AccessTokenMinutes);
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_settings.Key));
        var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Issuer = _settings.Issuer,
            Audience = _settings.Audience,
            Expires = expiresAt,
            SigningCredentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
        });

        return new LoginResultDto(token, expiresAt, refreshToken);
    }
}

using System.Text;
using Application.Common;
using Infrastructure.Auth;
using Infrastructure.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace WebAPI.Extensions;

public static class JwtExtensions
{
    public static IServiceCollection AddJwt(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddOptions<JwtSettings>()
            .Bind(configuration.GetSection("Jwt"))
            .Validate(x => Encoding.UTF8.GetByteCount(x.Key) >= 32,
                "Jwt:Key дар user-secrets нест ё аз 32 аломат кӯтоҳ аст")
            .ValidateOnStart();

        services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme)
            .Configure<IOptions<JwtSettings>>((options, settings) => Configure(options, settings.Value));

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer();
        services.AddAuthorization();
        return services;
    }

    private static void Configure(JwtBearerOptions options, JwtSettings settings)
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidIssuer = settings.Issuer,
            ValidAudience = settings.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(settings.Key)),
            NameClaimType = AppClaims.Name,
            RoleClaimType = AppClaims.Role,
            ClockSkew = TimeSpan.FromSeconds(30)
        };
        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = async context =>
            {
                var db = context.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
                var userId = int.Parse(context.Principal!.FindFirst(AppClaims.UserId)!.Value);
                var role = context.Principal.FindFirst(AppClaims.Role)?.Value;
                var cinemaId = context.Principal.FindFirst(AppClaims.CinemaId)?.Value;

                var isActive = await db.Users.AnyAsync(x => x.Id == userId && x.IsActive);
                var currentRole = await db.UserRoles
                    .Where(x => x.UserId == userId)
                    .Join(db.Roles, x => x.RoleId, x => x.Id, (x, r) => r.Name)
                    .FirstOrDefaultAsync();
                var currentCinemaId = await db.Employees
                    .Where(x => x.UserId == userId && x.IsActive)
                    .Select(x => (int?)x.CinemaId)
                    .FirstOrDefaultAsync();

                if (!isActive || role != currentRole || cinemaId != currentCinemaId?.ToString())
                    context.Fail("Аз нав ворид шавед");
            },
            OnChallenge = context =>
            {
                context.HandleResponse();
                return WriteAsync(context.Response, "Аввал ворид шавед", 401);
            },
            OnForbidden = context => WriteAsync(context.Response, "Шумо иҷозат надоред", 403)
        };
    }

    private static Task WriteAsync(HttpResponse response, string message, int statusCode)
    {
        response.StatusCode = statusCode;
        return response.WriteAsJsonAsync(GenericResponse<object>.Fail(message, statusCode));
    }
}

using Application.Contracts;
using Application.Interfaces;
using Application.Services;
using Domain.Entities;
using Infrastructure.Auth;
using Infrastructure.Cache;
using Infrastructure.Data;
using Infrastructure.Data.Seed;
using Infrastructure.Email;
using Infrastructure.Repositories;
using Infrastructure.Services;
using Infrastructure.Stubs;
using Microsoft.AspNetCore.Identity;
using Quartz;

namespace WebAPI.Extensions;

public static class AuthModule
{
    public static IServiceCollection AddAuthModule(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddHttpContextAccessor();
        services.AddScoped<ICurrentUser, CurrentUser>();
        services.AddScoped<IUnitOfWork, UnitOfWork>();

        var redis = configuration.GetConnectionString("Redis");
        if (string.IsNullOrWhiteSpace(redis)) services.AddDistributedMemoryCache();
        else services.AddStackExchangeRedisCache(options => options.Configuration = redis);
        services.AddScoped<ICacheService, CacheService>();

        services.AddIdentityCore<AppUser>(options =>
            {
                options.User.RequireUniqueEmail = true;
                options.Password.RequiredLength = 8;
                options.Password.RequireNonAlphanumeric = false;
                options.Lockout.MaxFailedAccessAttempts = 5;
                options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
            })
            .AddRoles<IdentityRole<int>>()
            .AddEntityFrameworkStores<AppDbContext>();

        services.AddScoped<JwtTokenService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<DbSeeder>();

        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IEmailQueue, EmailQueue>();
        services.AddScoped<IUserGuardService, StubUserGuardService>();

        services.AddScoped<ICityRepository, CityRepository>();
        services.AddScoped<ICityService, CityService>();

        return services;
    }

    public static void Register(IQuartzBuilder q)
    {
    }
}

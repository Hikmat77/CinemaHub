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
using Microsoft.AspNetCore.Identity;
using Quartz;
using StackExchange.Redis;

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
        else services.AddStackExchangeRedisCache(options =>
        {
            var settings = ConfigurationOptions.Parse(redis);
            settings.AbortOnConnectFail = false;
            settings.ConnectTimeout = 1000;
            settings.AsyncTimeout = 1000;
            settings.BacklogPolicy = BacklogPolicy.FailFast;
            options.ConfigurationOptions = settings;
        });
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
            .AddEntityFrameworkStores<AppDbContext>()
            .AddDefaultTokenProviders();
        services.AddDataProtection();
        services.Configure<DataProtectionTokenProviderOptions>(options =>
            options.TokenLifespan = TimeSpan.FromHours(1));

        services.AddScoped<JwtTokenService>();
        services.AddScoped<RefreshTokenService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<DbSeeder>();

        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<INotificationRepository, NotificationRepository>();
        services.AddScoped<IUserNotificationService, UserNotificationService>();
        services.AddScoped<IEmailQueue, EmailQueue>();
        services.Configure<SmtpSettings>(configuration.GetSection("Smtp"));
        services.AddHostedService<EmailSenderWorker>();
        services.AddScoped<IUserGuardService, UserGuardService>();

        services.AddScoped<IAuditLogRepository, AuditLogRepository>();
        services.AddScoped<IAuditLogService, AuditLogService>();

        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IUserService, UserService>();

        services.AddScoped<IEmployeeRepository, EmployeeRepository>();
        services.AddScoped<IEmployeeService, EmployeeService>();

        services.AddScoped<IShiftRepository, ShiftRepository>();
        services.AddScoped<IShiftService, ShiftService>();

        services.AddScoped<ICityRepository, CityRepository>();
        services.AddScoped<ICityService, CityService>();

        services.AddScoped<IRecommendationRepository, RecommendationRepository>();
        services.AddScoped<IRecommendationService, RecommendationService>();

        return services;
    }

    public static void Register(IQuartzBuilder q)
    {
    }
}

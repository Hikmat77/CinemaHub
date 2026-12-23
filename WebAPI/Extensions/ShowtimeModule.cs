using Application.Contracts;
using Application.Interfaces;
using Application.Services;
using Infrastructure.Jobs;
using Infrastructure.Repositories;
using Quartz;

namespace WebAPI.Extensions;

public static class ShowtimeModule
{
    public static IServiceCollection AddShowtimeModule(this IServiceCollection services)
    {
        services.AddScoped<IShowtimeRepository, ShowtimeRepository>();
        services.AddScoped<IShowtimeService, ShowtimeService>();

        services.AddScoped<IPriceRuleRepository, PriceRuleRepository>();
        services.AddScoped<IPriceRuleService, PriceRuleService>();
        services.AddScoped<IPriceService, PriceService>();

        services.AddScoped<IScreeningRepository, ScreeningRepository>();
        services.AddScoped<IScreeningService, ScreeningService>();

        services.AddScoped<IPromoCodeRepository, PromoCodeRepository>();
        services.AddScoped<IPromoCodeAdminService, PromoCodeAdminService>();
        services.AddScoped<IPromoCodeService, PromoCodeService>();

        services.AddScoped<ILoyaltyRepository, LoyaltyRepository>();
        services.AddScoped<ILoyaltyAccountService, LoyaltyAccountService>();
        services.AddScoped<ILoyaltyService, LoyaltyService>();

        services.AddScoped<IWaitlistRepository, WaitlistRepository>();
        services.AddScoped<IWaitlistEntryService, WaitlistEntryService>();
        services.AddScoped<IWaitlistService, WaitlistService>();

        return services;
    }

    public static void Register(IQuartzBuilder q)
    {
        q.ScheduleJob<ScreeningDeadlineJob>(x => x.WithSimpleSchedule(TimeSpan.FromMinutes(5)));
        q.ScheduleJob<SmartDiscountJob>(x => x.WithSimpleSchedule(TimeSpan.FromMinutes(15)));
    }
}

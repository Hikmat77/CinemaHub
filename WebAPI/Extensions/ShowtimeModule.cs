using Application.Contracts;
using Infrastructure.Stubs;
using Quartz;

namespace WebAPI.Extensions;

public static class ShowtimeModule
{
    public static IServiceCollection AddShowtimeModule(this IServiceCollection services)
    {
        services.AddScoped<IPriceService, StubPriceService>();
        services.AddScoped<IPromoCodeService, StubPromoCodeService>();
        services.AddScoped<ILoyaltyService, StubLoyaltyService>();
        services.AddScoped<IWaitlistService, StubWaitlistService>();

        return services;
    }

    public static void Register(IQuartzBuilder q)
    {
    }
}

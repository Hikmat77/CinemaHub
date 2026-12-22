using Application.Contracts;
using Infrastructure.Stubs;
using Quartz;

namespace WebAPI.Extensions;

public static class BookingModule
{
    public static IServiceCollection AddBookingModule(this IServiceCollection services)
    {
        services.AddScoped<IBookingFlow, StubBookingFlow>();
        services.AddScoped<ISeatFinder, StubSeatFinder>();

        return services;
    }

    public static void Register(IQuartzBuilder q)
    {
    }
}

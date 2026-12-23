using Application.Contracts;
using Application.Interfaces;
using Application.Services;
using Infrastructure.Jobs;
using Infrastructure.Repositories;
using Quartz;

namespace WebAPI.Extensions;

public static class BookingModule
{
    public static IServiceCollection AddBookingModule(this IServiceCollection services)
    {
        services.AddScoped<IHallRepository, HallRepository>();
        services.AddScoped<IHallService, HallService>();

        services.AddScoped<IBookingRepository, BookingRepository>();
        services.AddScoped<IBookingService, BookingService>();
        services.AddScoped<IBookingFlow, BookingFlow>();
        services.AddScoped<ISeatFinder, SeatFinder>();
        services.AddHostedService<ExpireBookingsWorker>();

        services.AddScoped<IRoomRepository, RoomRepository>();
        services.AddScoped<IRoomService, RoomService>();

        return services;
    }

    public static void Register(IQuartzBuilder q)
    {
    }
}

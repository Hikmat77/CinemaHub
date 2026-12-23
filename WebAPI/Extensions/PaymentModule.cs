using Application.Contracts;
using Application.Interfaces;
using Application.Services;
using Infrastructure.Jobs;
using Infrastructure.Repositories;
using Quartz;

namespace WebAPI.Extensions;

public static class PaymentModule
{
    public static IServiceCollection AddPaymentModule(this IServiceCollection services)
    {
        services.AddScoped<IPaymentRepository, PaymentRepository>();
        services.AddScoped<IPaymentService, PaymentService>();
        services.AddScoped<IPaymentFlow, PaymentFlow>();

        services.AddScoped<IReportRepository, ReportRepository>();
        services.AddScoped<IReportService, ReportService>();

        services.AddScoped<ITicketRepository, TicketRepository>();
        services.AddScoped<ITicketService, TicketService>();
        services.AddScoped<ITicketFlow, TicketFlow>();

        services.AddScoped<ITicketMarketRepository, TicketMarketRepository>();
        services.AddScoped<ITicketMarketService, TicketMarketService>();

        return services;
    }

    public static void Register(IQuartzBuilder q)
    {
        q.ScheduleJob<ExpireListingsJob>(trigger => trigger
            .WithIdentity(nameof(ExpireListingsJob))
            .WithSimpleSchedule(x => x.WithInterval(TimeSpan.FromMinutes(5)).RepeatForever()));
    }
}

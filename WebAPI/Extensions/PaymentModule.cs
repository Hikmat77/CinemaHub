using Application.Contracts;
using Application.Interfaces;
using Application.Services;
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

        return services;
    }

    public static void Register(IQuartzBuilder q)
    {
    }
}

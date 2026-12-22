using Application.Contracts;
using Infrastructure.Stubs;
using Quartz;

namespace WebAPI.Extensions;

public static class PaymentModule
{
    public static IServiceCollection AddPaymentModule(this IServiceCollection services)
    {
        services.AddScoped<IPaymentFlow, StubPaymentFlow>();
        services.AddScoped<ITicketFlow, StubTicketFlow>();

        return services;
    }

    public static void Register(IQuartzBuilder q)
    {
    }
}

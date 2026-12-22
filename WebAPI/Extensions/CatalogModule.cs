using Quartz;

namespace WebAPI.Extensions;

public static class CatalogModule
{
    public static IServiceCollection AddCatalogModule(this IServiceCollection services)
    {
        return services;
    }

    public static void Register(IQuartzBuilder q)
    {
    }
}

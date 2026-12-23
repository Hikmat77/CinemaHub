using Application.Interfaces;
using Application.Services;
using Infrastructure.Repositories;
using Quartz;

namespace WebAPI.Extensions;

public static class CatalogModule
{
    public static IServiceCollection AddCatalogModule(this IServiceCollection services)
    {
        services.AddScoped<IGenreRepository, GenreRepository>();
        services.AddScoped<IGenreService, GenreService>();
        services.AddScoped<ICinemaRepository, CinemaRepository>();
        services.AddScoped<ICinemaService, CinemaService>();
        services.AddScoped<IMovieRepository, MovieRepository>();
        services.AddScoped<IMovieService, MovieService>();
        services.AddScoped<IReviewRepository, ReviewRepository>();
        services.AddScoped<IReviewService, ReviewService>();
        return services;
    }

    public static void Register(IQuartzBuilder q)
    {
    }
}
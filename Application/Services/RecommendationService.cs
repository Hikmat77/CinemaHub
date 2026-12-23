using Application.Common;
using Application.Contracts;
using Application.DTOs;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

public class RecommendationService(IRecommendationRepository repository, ICurrentUser currentUser) : IRecommendationService
{
    private const int Count = 5;

    private readonly IRecommendationRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;

    public async Task<GenericResponse<List<GetMovieDto>>> GetMyAsync()
    {
        if (_currentUser.UserId is not { } userId)
            return GenericResponse<List<GetMovieDto>>.Fail("Аввал ворид шавед", 401);

        var movies = await _repository.GetForUserAsync(userId, Count);
        return GenericResponse<List<GetMovieDto>>.Ok(movies.Select(ToDto).ToList());
    }

    private static GetMovieDto ToDto(Movie x) => new(x.Id, x.Title, x.Description, x.PosterUrl, x.TrailerUrl, x.Director,
        x.Language, x.DurationMinutes, x.AgeLimit, x.ReleaseDate, x.Status, x.Rating,
        x.MovieGenres.Select(mg => new GetGenreDto(mg.GenreId, mg.Genre.Name)).ToList());
}

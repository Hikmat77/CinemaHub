using Application.Common;
using Application.Contracts;
using Application.DTOs;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

public class MovieService(IMovieRepository repository, ICacheService cache) : IMovieService
{
    private readonly IMovieRepository _repository = repository;
    private readonly ICacheService _cache = cache;

    public async Task<PagedResponse<GetMovieDto>> GetPagedAsync(MovieFilter filter)
    {
        var (movies, total) = await _repository.GetPagedAsync(filter);
        var items = movies.Select(ToDto).ToList();
        return PagedResponse<GetMovieDto>.Ok(items, total, filter);
    }

    public async Task<GenericResponse<GetMovieDto>> GetByIdAsync(int id)
    {
        var cached = await _cache.GetAsync<GetMovieDto>(CacheKeys.Movie(id));
        if (cached is not null) return GenericResponse<GetMovieDto>.Ok(cached);

        var movie = await _repository.GetByIdAsync(id);
        if (movie is null) return GenericResponse<GetMovieDto>.Fail("Филм ёфт нашуд", 404);

        var dto = ToDto(movie);
        await _cache.SetAsync(CacheKeys.Movie(id), dto, TimeSpan.FromMinutes(10));
        return GenericResponse<GetMovieDto>.Ok(dto);
    }

    public async Task<GenericResponse<GetMovieDto>> CreateAsync(SaveMovieDto dto)
    {
        var genreIds = dto.GenreIds.Distinct().ToList();
        if (await _repository.CountGenresAsync(genreIds) != genreIds.Count)
            return GenericResponse<GetMovieDto>.Fail("Баъзе жанрҳо ёфт нашуданд", 404);

        var movie = new Movie();
        Fill(movie, dto);
        movie.MovieGenres = genreIds.Select(genreId => new MovieGenre { GenreId = genreId }).ToList();
        await _repository.AddAsync(movie);

        var created = await _repository.GetByIdAsync(movie.Id);
        return GenericResponse<GetMovieDto>.Ok(ToDto(created!), "Филм сохта шуд", 201);
    }

    public async Task<GenericResponse<GetMovieDto>> UpdateAsync(int id, SaveMovieDto dto)
    {
        var movie = await _repository.GetByIdAsync(id);
        if (movie is null) return GenericResponse<GetMovieDto>.Fail("Филм ёфт нашуд", 404);

        var genreIds = dto.GenreIds.Distinct().ToList();
        if (await _repository.CountGenresAsync(genreIds) != genreIds.Count)
            return GenericResponse<GetMovieDto>.Fail("Баъзе жанрҳо ёфт нашуданд", 404);

        if (movie.DurationMinutes != dto.DurationMinutes && await _repository.IsUsedAsync(id))
            return GenericResponse<GetMovieDto>.Fail("Филм сеанс дорад, давомнокиаш иваз намешавад", 409);

        Fill(movie, dto);
        await _repository.UpdateGenresAsync(movie, genreIds);
        await _cache.RemoveAsync(CacheKeys.Movie(id));

        var updated = await _repository.GetByIdAsync(id);
        return GenericResponse<GetMovieDto>.Ok(ToDto(updated!), "Филм иваз шуд");
    }

    public async Task<GenericResponse<GetMovieDto>> SetStatusAsync(int id, SetMovieStatusDto dto)
    {
        var movie = await _repository.GetByIdAsync(id);
        if (movie is null) return GenericResponse<GetMovieDto>.Fail("Филм ёфт нашуд", 404);

        movie.Status = dto.Status;
        await _repository.SaveAsync();
        await _cache.RemoveAsync(CacheKeys.Movie(id));
        return GenericResponse<GetMovieDto>.Ok(ToDto(movie), "Статуси филм иваз шуд");
    }

    public async Task<GenericResponse<bool>> DeleteAsync(int id)
    {
        var movie = await _repository.GetByIdAsync(id);
        if (movie is null) return GenericResponse<bool>.Fail("Филм ёфт нашуд", 404);
        if (await _repository.IsUsedAsync(id))
            return GenericResponse<bool>.Fail("Филм сеанс ё дархости сеанс дорад, нест кардан намешавад", 409);

        await _repository.DeleteAsync(movie);
        await _cache.RemoveAsync(CacheKeys.Movie(id));
        return GenericResponse<bool>.Ok(true, "Филм нест шуд");
    }

    private static void Fill(Movie movie, SaveMovieDto dto)
    {
        movie.Title = dto.Title.Trim();
        movie.Description = dto.Description;
        movie.PosterUrl = dto.PosterUrl;
        movie.TrailerUrl = dto.TrailerUrl;
        movie.Director = dto.Director;
        movie.Language = dto.Language.Trim();
        movie.DurationMinutes = dto.DurationMinutes;
        movie.AgeLimit = dto.AgeLimit;
        movie.ReleaseDate = dto.ReleaseDate;
    }

    private static GetMovieDto ToDto(Movie x) => new(x.Id, x.Title, x.Description, x.PosterUrl, x.TrailerUrl, x.Director,
        x.Language, x.DurationMinutes, x.AgeLimit, x.ReleaseDate, x.Status, x.Rating,
        x.MovieGenres.Select(mg => new GetGenreDto(mg.GenreId, mg.Genre.Name)).ToList());
}

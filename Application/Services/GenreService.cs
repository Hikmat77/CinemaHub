using Application.Common;
using Application.Contracts;
using Application.DTOs;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

public class GenreService(IGenreRepository repository, ICacheService cache) : IGenreService
{
    private readonly IGenreRepository _repository = repository;
    private readonly ICacheService _cache = cache;

    public async Task<GenericResponse<List<GetGenreDto>>> GetAllAsync()
    {
        var cached = await _cache.GetAsync<List<GetGenreDto>>(CacheKeys.Genres);
        if (cached is not null) return GenericResponse<List<GetGenreDto>>.Ok(cached);

        var genres = await _repository.GetAllAsync();
        var result = genres.Select(ToDto).ToList();
        await _cache.SetAsync(CacheKeys.Genres, result, TimeSpan.FromMinutes(10));
        return GenericResponse<List<GetGenreDto>>.Ok(result);
    }

    public async Task<GenericResponse<GetGenreDto>> CreateAsync(SaveGenreDto dto)
    {
        var name = dto.Name.Trim();
        if (await _repository.NameExistsAsync(name, 0))
            return GenericResponse<GetGenreDto>.Fail("Чунин жанр аллакай ҳаст", 409);

        var genre = new Genre { Name = name };
        await _repository.AddAsync(genre);
        await _cache.RemoveAsync(CacheKeys.Genres);
        return GenericResponse<GetGenreDto>.Ok(ToDto(genre), "Жанр сохта шуд", 201);
    }

    public async Task<GenericResponse<GetGenreDto>> UpdateAsync(int id, SaveGenreDto dto)
    {
        var genre = await _repository.GetByIdAsync(id);
        if (genre is null) return GenericResponse<GetGenreDto>.Fail("Жанр ёфт нашуд", 404);

        var name = dto.Name.Trim();
        if (await _repository.NameExistsAsync(name, id))
            return GenericResponse<GetGenreDto>.Fail("Чунин жанр аллакай ҳаст", 409);

        genre.Name = name;
        await _repository.SaveAsync();
        await _cache.RemoveAsync(CacheKeys.Genres);

        // номи жанр дар кэши филмҳо ҳам ҳаст, онҳоро низ тоза мекунем
        foreach (var movieId in await _repository.GetMovieIdsAsync(id))
            await _cache.RemoveAsync(CacheKeys.Movie(movieId));

        return GenericResponse<GetGenreDto>.Ok(ToDto(genre), "Жанр иваз шуд");
    }

    public async Task<GenericResponse<bool>> DeleteAsync(int id)
    {
        var genre = await _repository.GetByIdAsync(id);
        if (genre is null) return GenericResponse<bool>.Fail("Жанр ёфт нашуд", 404);
        if (await _repository.HasMoviesAsync(id))
            return GenericResponse<bool>.Fail("Жанр филм дорад, нест кардан намешавад", 409);

        await _repository.DeleteAsync(genre);
        await _cache.RemoveAsync(CacheKeys.Genres);
        return GenericResponse<bool>.Ok(true, "Жанр нест шуд");
    }

    private static GetGenreDto ToDto(Genre genre) => new(genre.Id, genre.Name);
}

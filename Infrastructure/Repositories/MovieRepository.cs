using Application.DTOs;
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class MovieRepository(AppDbContext context) : IMovieRepository
{
    private readonly AppDbContext _context = context;

    public async Task<(List<Movie> Movies, int Total)> GetPagedAsync(MovieFilter filter)
    {
        var query = _context.Movies.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var search = filter.Search.Trim().ToLower();
            query = query.Where(x => x.Title.ToLower().Contains(search));
        }
        if (filter.GenreId is not null)
            query = query.Where(x => x.MovieGenres.Any(mg => mg.GenreId == filter.GenreId));
        if (filter.Status is not null)
            query = query.Where(x => x.Status == filter.Status);

        var total = await query.CountAsync();
        var movies = await query
            .OrderBy(x => x.Title).ThenBy(x => x.Id)
            .Skip((filter.PageNumber - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Include(x => x.MovieGenres).ThenInclude(x => x.Genre)
            .ToListAsync();

        return (movies, total);
    }

    public Task<Movie?> GetByIdAsync(int id) =>
        _context.Movies.Include(x => x.MovieGenres).ThenInclude(x => x.Genre).FirstOrDefaultAsync(x => x.Id == id);
    public Task<int> CountGenresAsync(List<int> genreIds) => _context.Genres.CountAsync(x => genreIds.Contains(x.Id));

    public async Task<bool> IsUsedAsync(int id) =>
        await _context.Showtimes.AnyAsync(x => x.MovieId == id) ||
        await _context.ScreeningRequests.AnyAsync(x => x.MovieId == id);

    public async Task AddAsync(Movie movie) { _context.Movies.Add(movie); await _context.SaveChangesAsync(); }

    public async Task UpdateGenresAsync(Movie movie, List<int> genreIds)
    {
        var removed = movie.MovieGenres.Where(x => !genreIds.Contains(x.GenreId)).ToList();
        _context.MovieGenres.RemoveRange(removed);

        var added = genreIds
            .Where(genreId => movie.MovieGenres.All(x => x.GenreId != genreId))
            .Select(genreId => new MovieGenre { MovieId = movie.Id, GenreId = genreId })
            .ToList();
        _context.MovieGenres.AddRange(added);

        await _context.SaveChangesAsync();
    }

    public Task SaveAsync() => _context.SaveChangesAsync();

    public async Task DeleteAsync(Movie movie)
    {
        // OnDelete = Restrict, барои ҳамин аввал сатрҳои вобастаро нест мекунем
        var reviews = await _context.Reviews.Where(x => x.MovieId == movie.Id).ToListAsync();
        _context.Reviews.RemoveRange(reviews);
        _context.MovieGenres.RemoveRange(movie.MovieGenres);
        _context.Movies.Remove(movie);
        await _context.SaveChangesAsync();
    }
}

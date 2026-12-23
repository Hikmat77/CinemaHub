using Application.DTOs;
using Domain.Entities;

namespace Application.Interfaces;

public interface IMovieRepository
{
    Task<(List<Movie> Movies, int Total)> GetPagedAsync(MovieFilter filter);
    Task<Movie?> GetByIdAsync(int id);
    Task<int> CountGenresAsync(List<int> genreIds);
    Task<bool> IsUsedAsync(int id);
    Task AddAsync(Movie movie);
    Task UpdateGenresAsync(Movie movie, List<int> genreIds);
    Task SaveAsync();
    Task DeleteAsync(Movie movie);
}

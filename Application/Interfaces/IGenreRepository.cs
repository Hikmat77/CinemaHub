using Domain.Entities;

namespace Application.Interfaces;

public interface IGenreRepository
{
    Task<List<Genre>> GetAllAsync();
    Task<Genre?> GetByIdAsync(int id);
    Task<bool> NameExistsAsync(string name, int exceptId);
    Task<bool> HasMoviesAsync(int id);
    Task<List<int>> GetMovieIdsAsync(int id);
    Task AddAsync(Genre genre);
    Task SaveAsync();
    Task DeleteAsync(Genre genre);
}

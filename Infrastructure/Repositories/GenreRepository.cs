using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class GenreRepository(AppDbContext context) : IGenreRepository
{
    private readonly AppDbContext _context = context;

    public Task<List<Genre>> GetAllAsync() =>
        _context.Genres.AsNoTracking().OrderBy(x => x.Name).ToListAsync();
    public Task<Genre?> GetByIdAsync(int id) => _context.Genres.FirstOrDefaultAsync(x => x.Id == id);
    public Task<bool> NameExistsAsync(string name, int exceptId) =>
        _context.Genres.AnyAsync(x => x.Id != exceptId && x.Name.ToLower() == name.ToLower());
    public Task<bool> HasMoviesAsync(int id) => _context.MovieGenres.AnyAsync(x => x.GenreId == id);
    public Task<List<int>> GetMovieIdsAsync(int id) =>
        _context.MovieGenres.Where(x => x.GenreId == id).Select(x => x.MovieId).ToListAsync();
    public async Task AddAsync(Genre genre) { _context.Genres.Add(genre); await _context.SaveChangesAsync(); }
    public Task SaveAsync() => _context.SaveChangesAsync();
    public async Task DeleteAsync(Genre genre) { _context.Genres.Remove(genre); await _context.SaveChangesAsync(); }
}

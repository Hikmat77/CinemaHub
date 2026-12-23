using Domain.Enums;
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class ReviewRepository(AppDbContext context) : IReviewRepository
{
    private readonly AppDbContext _context = context;

    public async Task<(List<Review> Reviews, int Total)> GetByMovieAsync(int movieId, int pageNumber, int pageSize)
    {
        var query = _context.Reviews.AsNoTracking().Where(x => x.MovieId == movieId);
        var total = await query.CountAsync();
        var reviews = await query
            .OrderByDescending(x => x.CreatedAt).ThenByDescending(x => x.Id)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Include(x => x.User)
            .ToListAsync();
        return (reviews, total);
    }

    public Task<Review?> GetByIdAsync(int id) =>
        _context.Reviews.Include(x => x.User).FirstOrDefaultAsync(x => x.Id == id);
    public Task<bool> MovieExistsAsync(int movieId) => _context.Movies.AnyAsync(x => x.Id == movieId);
    public Task<bool> ExistsAsync(int movieId, int userId) =>
        _context.Reviews.AnyAsync(x => x.MovieId == movieId && x.UserId == userId);
    public Task<bool> HasUsedTicketAsync(int movieId, int userId) =>
        _context.Tickets.AnyAsync(x => x.UserId == userId && x.Status == TicketStatus.Used && x.Showtime.MovieId == movieId);
    public async Task AddAsync(Review review) { _context.Reviews.Add(review); await _context.SaveChangesAsync(); }
    public Task SaveAsync() => _context.SaveChangesAsync();
    public async Task DeleteAsync(Review review) { _context.Reviews.Remove(review); await _context.SaveChangesAsync(); }

    public async Task UpdateMovieRatingAsync(int movieId)
    {
        await _context.Movies
            .Where(x => x.Id == movieId)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Rating, x => x.Rating));

        var average = await _context.Reviews.Where(x => x.MovieId == movieId).AverageAsync(x => (decimal?)x.Score);
        var rating = Math.Round(average ?? 0, 2);
        await _context.Movies
            .Where(x => x.Id == movieId)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.Rating, rating));
    }
}

using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class RecommendationRepository(AppDbContext context) : IRecommendationRepository
{
    private readonly AppDbContext _context = context;

    public Task<List<Movie>> GetForUserAsync(int userId, int count)
    {
        var watchedMovieIds = _context.Tickets
            .Where(x => x.UserId == userId && x.Status == TicketStatus.Used)
            .Select(x => x.Showtime.MovieId);

        var watchedGenres = _context.MovieGenres.Where(x => watchedMovieIds.Contains(x.MovieId));

        return _context.Movies.AsNoTracking()
            .Where(x => x.Status == MovieStatus.NowShowing && !watchedMovieIds.Contains(x.Id))
            .OrderByDescending(x => x.MovieGenres
                .SelectMany(mg => watchedGenres.Where(w => w.GenreId == mg.GenreId))
                .Count())
            .ThenByDescending(x => x.Rating)
            .ThenBy(x => x.Id)
            .Take(count)
            .Include(x => x.MovieGenres).ThenInclude(x => x.Genre)
            .ToListAsync();
    }
}

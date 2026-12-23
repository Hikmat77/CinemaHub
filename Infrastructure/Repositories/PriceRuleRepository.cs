using Application.DTOs.PriceRule;
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class PriceRuleRepository(AppDbContext context) : IPriceRuleRepository
{
    private readonly AppDbContext _context = context;

    // cinemaId = null → ҳама; вагарна қоидаҳои филиал ва қоидаҳои умумӣ
    public Task<List<GetPriceRuleDto>> GetAllAsync(int? cinemaId)
    {
        var query = _context.PriceRules.AsNoTracking();
        if (cinemaId is not null) query = query.Where(x => x.CinemaId == null || x.CinemaId == cinemaId);
        return ToDto(query.OrderBy(x => x.Id)).ToListAsync();
    }

    public Task<GetPriceRuleDto?> GetDtoAsync(int id) =>
        ToDto(_context.PriceRules.AsNoTracking().Where(x => x.Id == id)).FirstOrDefaultAsync();

    public Task<PriceRule?> GetByIdAsync(int id) => _context.PriceRules.FirstOrDefaultAsync(x => x.Id == id);

    public Task<bool> CinemaExistsAsync(int cinemaId) => _context.Cinemas.AnyAsync(x => x.Id == cinemaId);

    public async Task AddAsync(PriceRule rule)
    {
        _context.PriceRules.Add(rule);
        await _context.SaveChangesAsync();
    }

    public Task SaveAsync() => _context.SaveChangesAsync();

    public async Task DeleteAsync(PriceRule rule)
    {
        _context.PriceRules.Remove(rule);
        await _context.SaveChangesAsync();
    }

    public Task<Showtime?> GetShowtimeAsync(int showtimeId) =>
        _context.Showtimes.AsNoTracking().Include(x => x.Hall).FirstOrDefaultAsync(x => x.Id == showtimeId);

    public Task<List<Seat>> GetSeatsAsync(int hallId, List<int> seatIds) =>
        _context.Seats.AsNoTracking().Where(x => x.HallId == hallId && seatIds.Contains(x.Id)).ToListAsync();

    public Task<List<PriceRule>> GetActiveAsync(int cinemaId) =>
        _context.PriceRules.AsNoTracking()
            .Where(x => x.IsActive && (x.CinemaId == null || x.CinemaId == cinemaId))
            .ToListAsync();

    private static IQueryable<GetPriceRuleDto> ToDto(IQueryable<PriceRule> query) =>
        query.Select(x => new GetPriceRuleDto(
            x.Id,
            x.Name,
            x.CinemaId,
            x.Cinema == null ? null : x.Cinema.Name,
            x.Days,
            x.FromTime,
            x.ToTime,
            x.SeatType,
            x.Percent,
            x.IsActive));
}

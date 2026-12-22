using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class HallRepository(AppDbContext context) : IHallRepository
{
    private readonly AppDbContext _context = context;

    public Task<List<Hall>> GetByCinemaAsync(int cinemaId) =>
        _context.Halls.AsNoTracking().Where(x => x.CinemaId == cinemaId).OrderBy(x => x.Name).ToListAsync();

    public Task<Hall?> GetByIdAsync(int id) => _context.Halls.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);

    public Task<Hall?> GetWithSeatsAsync(int id) =>
        _context.Halls.Include(x => x.Seats).FirstOrDefaultAsync(x => x.Id == id);

    public Task<List<Seat>> GetSeatsAsync(int hallId) =>
        _context.Seats.AsNoTracking().Where(x => x.HallId == hallId)
            .OrderBy(x => x.Row).ThenBy(x => x.Number).ToListAsync();

    public Task<Seat?> GetSeatAsync(int id) =>
        _context.Seats.Include(x => x.Hall).FirstOrDefaultAsync(x => x.Id == id);

    public Task<bool> CinemaExistsAsync(int cinemaId) => _context.Cinemas.AnyAsync(x => x.Id == cinemaId);

    public Task<bool> NameExistsAsync(int cinemaId, string name, int exceptId) =>
        _context.Halls.AnyAsync(x =>
            x.CinemaId == cinemaId && x.Id != exceptId && x.Name.ToLower() == name.ToLower());

    // «Сеанси мардумӣ» ҳам ба зал ва шумораи ҷойҳояш вобаста аст
    public async Task<bool> IsUsedAsync(int id) =>
        await _context.Showtimes.AnyAsync(x => x.HallId == id) ||
        await _context.ScreeningRequests.AnyAsync(x => x.HallId == id);

    public async Task AddAsync(Hall hall) { _context.Halls.Add(hall); await _context.SaveChangesAsync(); }

    public Task SaveAsync() => _context.SaveChangesAsync();

    public async Task RemoveSeatsAsync(Hall hall)
    {
        _context.Seats.RemoveRange(hall.Seats);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Hall hall)
    {
        _context.Seats.RemoveRange(hall.Seats);
        _context.Halls.Remove(hall);
        await _context.SaveChangesAsync();
    }
}

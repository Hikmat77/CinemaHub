using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class CinemaRepository(AppDbContext context) : ICinemaRepository
{
    private readonly AppDbContext _context = context;

    public Task<List<Cinema>> GetAllAsync(int? cityId) =>
        _context.Cinemas.AsNoTracking()
            .Include(x => x.City)
            .Where(x => cityId == null || x.CityId == cityId)
            .OrderBy(x => x.Name)
            .ToListAsync();
    public Task<Cinema?> GetByIdAsync(int id) =>
        _context.Cinemas.Include(x => x.City).FirstOrDefaultAsync(x => x.Id == id);
    public Task<bool> CityExistsAsync(int cityId) => _context.Cities.AnyAsync(x => x.Id == cityId);
    public async Task AddAsync(Cinema cinema) { _context.Cinemas.Add(cinema); await _context.SaveChangesAsync(); }
    public Task SaveAsync() => _context.SaveChangesAsync();
}

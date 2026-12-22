using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class CityRepository(AppDbContext context) : ICityRepository
{
    private readonly AppDbContext _context = context;

    public Task<List<City>> GetAllAsync() =>
        _context.Cities.AsNoTracking().OrderBy(x => x.Name).ToListAsync();
    public Task<City?> GetByIdAsync(int id) => _context.Cities.FirstOrDefaultAsync(x => x.Id == id);
    public Task<bool> NameExistsAsync(string name, int exceptId) =>
        _context.Cities.AnyAsync(x => x.Id != exceptId && x.Name.ToLower() == name.ToLower());
    public Task<bool> HasCinemasAsync(int id) => _context.Cinemas.AnyAsync(x => x.CityId == id);
    public async Task AddAsync(City city) { _context.Cities.Add(city); await _context.SaveChangesAsync(); }
    public Task SaveAsync() => _context.SaveChangesAsync();
    public async Task DeleteAsync(City city) { _context.Cities.Remove(city); await _context.SaveChangesAsync(); }
}

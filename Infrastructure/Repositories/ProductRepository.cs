using Application.DTOs.Product;
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class ProductRepository(AppDbContext context) : IProductRepository
{
    private readonly AppDbContext _context = context;

    public Task<List<GetProductDto>> GetAllAsync(ProductFilter filter, bool withInactive)
    {
        var query = _context.Products.AsNoTracking();
        if (!withInactive) query = query.Where(x => x.IsActive);
        if (filter.CinemaId is not null) query = query.Where(x => x.CinemaId == filter.CinemaId);
        if (filter.Category is not null) query = query.Where(x => x.Category == filter.Category);
        return query.OrderBy(x => x.CinemaId).ThenBy(x => x.Name)
            .Select(x => new GetProductDto(
                x.Id, x.CinemaId, x.Name, x.Category, x.Price, x.Stock, x.IsActive))
            .ToListAsync();
    }

    public Task<Product?> GetByIdAsync(int id) => _context.Products.FirstOrDefaultAsync(x => x.Id == id);

    public Task<List<Product>> GetByIdsAsync(List<int> ids) =>
        _context.Products.AsNoTracking().Where(x => ids.Contains(x.Id)).ToListAsync();

    public Task<bool> NameExistsAsync(int cinemaId, string name, int exceptId) =>
        _context.Products.AnyAsync(x =>
            x.CinemaId == cinemaId && x.Id != exceptId && x.Name.ToLower() == name.ToLower());

    public Task<bool> CinemaIsActiveAsync(int cinemaId) =>
        _context.Cinemas.AnyAsync(x => x.Id == cinemaId && x.IsActive);

    public Task LockAsync(int id) =>
        _context.Database.ExecuteSqlAsync($"SELECT 1 FROM \"Products\" WHERE \"Id\" = {id} FOR UPDATE");

    public async Task AddAsync(Product product)
    {
        _context.Products.Add(product);
        await _context.SaveChangesAsync();
    }

    public Task SaveAsync() => _context.SaveChangesAsync();
}

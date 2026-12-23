using Application.DTOs.Product;
using Domain.Entities;

namespace Application.Interfaces;

public interface IProductRepository
{
    Task<List<GetProductDto>> GetAllAsync(ProductFilter filter, bool withInactive);
    Task<Product?> GetByIdAsync(int id);
    Task<List<Product>> GetByIdsAsync(List<int> ids);
    Task<bool> NameExistsAsync(int cinemaId, string name, int exceptId);
    Task<bool> CinemaIsActiveAsync(int cinemaId);
    Task LockAsync(int id);
    Task AddAsync(Product product);
    Task SaveAsync();
}

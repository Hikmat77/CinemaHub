using Domain.Entities;

namespace Application.Interfaces;

public interface ICinemaRepository
{
    Task<List<Cinema>> GetAllAsync(int? cityId);
    Task<Cinema?> GetByIdAsync(int id);
    Task<bool> CityExistsAsync(int cityId);
    Task AddAsync(Cinema cinema);
    Task SaveAsync();
}

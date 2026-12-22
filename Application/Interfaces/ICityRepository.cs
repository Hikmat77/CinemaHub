using Domain.Entities;

namespace Application.Interfaces;

public interface ICityRepository
{
    Task<List<City>> GetAllAsync();
    Task<City?> GetByIdAsync(int id);
    Task<bool> NameExistsAsync(string name, int exceptId);
    Task<bool> HasCinemasAsync(int id);
    Task AddAsync(City city);
    Task SaveAsync();
    Task DeleteAsync(City city);
}

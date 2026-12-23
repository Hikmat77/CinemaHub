using Domain.Entities;

namespace Application.Interfaces;

public interface IHallRepository
{
    Task<List<Hall>> GetByCinemaAsync(int cinemaId);
    Task<Hall?> GetByIdAsync(int id);
    Task<Hall?> GetWithSeatsAsync(int id);
    Task<List<Seat>> GetSeatsAsync(int hallId);
    Task<Seat?> GetSeatAsync(int id);
    Task<bool> CinemaExistsAsync(int cinemaId);
    Task<bool> NameExistsAsync(int cinemaId, string name, int exceptId);
    Task<bool> IsUsedAsync(int id);
    Task AddAsync(Hall hall);
    Task SaveAsync();
    Task RemoveSeatsAsync(Hall hall);
    Task DeleteAsync(Hall hall);
}

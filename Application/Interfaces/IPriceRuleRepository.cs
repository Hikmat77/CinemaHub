using Application.DTOs.PriceRule;
using Domain.Entities;

namespace Application.Interfaces;

public interface IPriceRuleRepository
{
    Task<List<GetPriceRuleDto>> GetAllAsync(int? cinemaId);
    Task<GetPriceRuleDto?> GetDtoAsync(int id);
    Task<PriceRule?> GetByIdAsync(int id);
    Task<bool> CinemaExistsAsync(int cinemaId);
    Task AddAsync(PriceRule rule);
    Task SaveAsync();
    Task DeleteAsync(PriceRule rule);

    Task<Showtime?> GetShowtimeAsync(int showtimeId);
    Task<List<Seat>> GetSeatsAsync(int hallId, List<int> seatIds);
    Task<List<PriceRule>> GetActiveAsync(int cinemaId);
}

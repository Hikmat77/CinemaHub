using Domain.Entities;

namespace Application.Interfaces;

public interface IRecommendationRepository
{
    Task<List<Movie>> GetForUserAsync(int userId, int count);
}

using Domain.Entities;

namespace Application.Interfaces;

public interface IReviewRepository
{
    Task<(List<Review> Reviews, int Total)> GetByMovieAsync(int movieId, int pageNumber, int pageSize);
    Task<Review?> GetByIdAsync(int id);
    Task<bool> MovieExistsAsync(int movieId);
    Task<bool> ExistsAsync(int movieId, int userId);
    Task<bool> HasUsedTicketAsync(int movieId, int userId);
    Task AddAsync(Review review);
    Task SaveAsync();
    Task DeleteAsync(Review review);
    Task UpdateMovieRatingAsync(int movieId);
}

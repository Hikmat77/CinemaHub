using Application.Common;
using Application.Contracts;
using Application.DTOs;
using Application.Interfaces;
using Domain.Constants;
using Domain.Entities;

namespace Application.Services;

public class ReviewService(
    IReviewRepository repository,
    ICurrentUser currentUser,
    ICacheService cache,
    IUnitOfWork unitOfWork) : IReviewService
{
    private readonly IReviewRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly ICacheService _cache = cache;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public async Task<PagedResponse<GetReviewDto>> GetByMovieAsync(int movieId, PagedFilter filter)
    {
        var (reviews, total) = await _repository.GetByMovieAsync(movieId, filter.PageNumber, filter.PageSize);
        var items = reviews.Select(ToDto).ToList();
        return PagedResponse<GetReviewDto>.Ok(items, total, filter);
    }

    public async Task<GenericResponse<GetReviewDto>> CreateAsync(CreateReviewDto dto)
    {
        if (_currentUser.UserId is not int userId)
            return GenericResponse<GetReviewDto>.Fail("Аввал ворид шавед", 401);
        if (!await _repository.MovieExistsAsync(dto.MovieId))
            return GenericResponse<GetReviewDto>.Fail("Филм ёфт нашуд", 404);
        if (!await _repository.HasUsedTicketAsync(dto.MovieId, userId))
            return GenericResponse<GetReviewDto>.Fail("Отзыв танҳо баъди дидани филм мумкин аст", 403);
        if (await _repository.ExistsAsync(dto.MovieId, userId))
            return GenericResponse<GetReviewDto>.Fail("Шумо барои ин филм аллакай отзыв навиштаед", 409);

        var review = new Review { MovieId = dto.MovieId, UserId = userId, Score = dto.Score, Text = dto.Text };
        await _repository.AddAsync(review);
        await RefreshRatingAsync(dto.MovieId);

        var created = await _repository.GetByIdAsync(review.Id);
        return GenericResponse<GetReviewDto>.Ok(ToDto(created!), "Отзыв илова шуд", 201);
    }

    public async Task<GenericResponse<GetReviewDto>> UpdateAsync(int id, UpdateReviewDto dto)
    {
        var review = await _repository.GetByIdAsync(id);
        if (review is null) return GenericResponse<GetReviewDto>.Fail("Отзыв ёфт нашуд", 404);
        if (review.UserId != _currentUser.UserId)
            return GenericResponse<GetReviewDto>.Fail("Ин отзыви шумо нест", 403);

        review.Score = dto.Score;
        review.Text = dto.Text;
        await _repository.SaveAsync();
        await RefreshRatingAsync(review.MovieId);
        return GenericResponse<GetReviewDto>.Ok(ToDto(review), "Отзыв иваз шуд");
    }

    public async Task<GenericResponse<bool>> DeleteAsync(int id)
    {
        var review = await _repository.GetByIdAsync(id);
        if (review is null) return GenericResponse<bool>.Fail("Отзыв ёфт нашуд", 404);

        var isAdmin = _currentUser.IsInRole(Roles.SuperAdmin) || _currentUser.IsInRole(Roles.Admin);
        if (review.UserId != _currentUser.UserId && !isAdmin)
            return GenericResponse<bool>.Fail("Ин отзыви шумо нест", 403);

        await _repository.DeleteAsync(review);
        await RefreshRatingAsync(review.MovieId);
        return GenericResponse<bool>.Ok(true, "Отзыв нест шуд");
    }

    private async Task RefreshRatingAsync(int movieId)
    {
        await _unitOfWork.ExecuteAsync(async () =>
        {
            await _repository.UpdateMovieRatingAsync(movieId);
            return GenericResponse<bool>.Ok(true);
        });
        await _cache.RemoveAsync(CacheKeys.Movie(movieId));
    }

    private static GetReviewDto ToDto(Review x) =>
        new(x.Id, x.MovieId, x.UserId, x.User.FullName, x.Score, x.Text, x.CreatedAt);
}

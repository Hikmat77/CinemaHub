using Application.Common;
using Application.DTOs;

namespace Application.Interfaces;

public interface IReviewService
{
    Task<PagedResponse<GetReviewDto>> GetByMovieAsync(int movieId, PagedFilter filter);
    Task<GenericResponse<GetReviewDto>> CreateAsync(CreateReviewDto dto);
    Task<GenericResponse<GetReviewDto>> UpdateAsync(int id, UpdateReviewDto dto);
    Task<GenericResponse<bool>> DeleteAsync(int id);
}

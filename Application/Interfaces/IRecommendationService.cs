using Application.Common;
using Application.DTOs;

namespace Application.Interfaces;

public interface IRecommendationService
{
    Task<GenericResponse<List<GetMovieDto>>> GetMyAsync();
}

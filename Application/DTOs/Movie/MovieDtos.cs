using Application.Common;
using Domain.Enums;

namespace Application.DTOs;

public record SaveMovieDto(string Title, string? Description, string? PosterUrl, string? TrailerUrl, string? Director,
    string Language, int DurationMinutes, int AgeLimit, DateOnly ReleaseDate, List<int> GenreIds);
public record SetMovieStatusDto(MovieStatus Status);
public record GetMovieDto(int Id, string Title, string? Description, string? PosterUrl, string? TrailerUrl, string? Director,
    string Language, int DurationMinutes, int AgeLimit, DateOnly ReleaseDate, MovieStatus Status, decimal Rating,
    List<GetGenreDto> Genres);

public class MovieFilter : PagedFilter
{
    public string? Search { get; set; }
    public int? GenreId { get; set; }
    public MovieStatus? Status { get; set; }
}

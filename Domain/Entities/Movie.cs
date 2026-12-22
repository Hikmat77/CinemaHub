using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class Movie : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? PosterUrl { get; set; }
    public string? TrailerUrl { get; set; }
    public string? Director { get; set; }
    public string Language { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public int AgeLimit { get; set; }
    public DateOnly ReleaseDate { get; set; }
    public MovieStatus Status { get; set; } = MovieStatus.ComingSoon;
    public decimal Rating { get; set; }
    public List<MovieGenre> MovieGenres { get; set; } = new();
    public List<Review> Reviews { get; set; } = new();
}

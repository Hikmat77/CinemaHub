namespace Application.DTOs.Showtime;

public record SaveShowtimeDto(int MovieId, int HallId, DateTime StartsAt, decimal BasePrice);

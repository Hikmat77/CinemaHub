using Domain.Enums;

namespace Application.DTOs.Showtime;

public record GetShowtimeDto(
    int Id,
    int MovieId,
    string MovieTitle,
    int CinemaId,
    string CinemaName,
    int HallId,
    string HallName,
    HallType HallType,
    DateTime StartsAt,
    DateTime EndsAt,
    decimal BasePrice,
    int DiscountPercent,
    ShowtimeStatus Status);

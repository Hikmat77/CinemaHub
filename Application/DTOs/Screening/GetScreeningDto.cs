using Domain.Enums;

namespace Application.DTOs.Screening;

public record GetScreeningDto(
    int Id,
    int MovieId,
    string MovieTitle,
    int CinemaId,
    string CinemaName,
    DateTime StartsAt,
    int? HallId,
    string? HallName,
    decimal? PricePerSeat,
    int? MinSeats,
    int CollectedSeats,
    DateTime? Deadline,
    ScreeningStatus Status,
    int? ShowtimeId);

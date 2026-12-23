using Domain.Enums;

namespace Application.DTOs.Waitlist;

public record GetWaitlistEntryDto(
    int Id,
    int ShowtimeId,
    string MovieTitle,
    string CinemaName,
    string HallName,
    DateTime StartsAt,
    WaitlistStatus Status,
    DateTime CreatedAt);

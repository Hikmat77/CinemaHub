using Domain.Enums;

namespace Application.DTOs.Screening;

public record GetPledgeDto(
    int Id,
    int ScreeningId,
    string MovieTitle,
    string CinemaName,
    DateTime StartsAt,
    ScreeningStatus ScreeningStatus,
    int? ShowtimeId,
    int SeatsCount,
    decimal Amount,
    int? PaymentId,
    PledgeStatus Status,
    DateTime CreatedAt);

using Domain.Enums;

namespace Application.DTOs.Ticket;

public record GetTicketDto(
    int Id,
    string Code,
    int ShowtimeId,
    string MovieTitle,
    int CinemaId,
    string CinemaName,
    string HallName,
    DateTime StartsAt,
    DateTime EndsAt,
    int Row,
    int Number,
    SeatType SeatType,
    int? UserId,
    decimal PricePaid,
    TicketStatus Status,
    DateTime? UsedAt);

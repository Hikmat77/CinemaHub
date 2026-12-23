using Domain.Enums;

namespace Application.DTOs.Loyalty;

public record GetBonusTransactionDto(
    int Id, BonusType Type, decimal Amount, int? BookingId, int? TicketId, DateTime CreatedAt);

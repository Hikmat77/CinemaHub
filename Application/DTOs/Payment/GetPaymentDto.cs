using Domain.Enums;

namespace Application.DTOs.Payment;

public record GetPaymentDto(
    int Id,
    PaymentPurpose Purpose,
    int ReferenceId,
    int CinemaId,
    string CinemaName,
    int? UserId,
    decimal Amount,
    decimal RefundedAmount,
    PaymentMethod Method,
    PaymentStatus Status,
    DateTime PaidAt);

using Domain.Enums;

namespace Application.Contracts;

public record ChargeRequest(PaymentPurpose Purpose, int ReferenceId, int CinemaId, int? UserId,
    decimal Amount, PaymentMethod Method, string? TestCard);

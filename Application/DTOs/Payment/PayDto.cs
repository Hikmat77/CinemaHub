using Domain.Enums;

namespace Application.DTOs.Payment;

public record PayDto(PaymentMethod Method, string? TestCard);

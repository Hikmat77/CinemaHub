namespace Application.DTOs.Payment;

public record RefundPaymentDto(decimal? Amount, string Reason);

namespace Application.DTOs.Payment;

// Amount = null → ҳамаи маблағи боқимонда бармегардад ва билетҳо бекор мешаванд
public record RefundPaymentDto(decimal? Amount, string Reason);

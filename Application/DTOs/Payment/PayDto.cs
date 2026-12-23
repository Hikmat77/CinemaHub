using Domain.Enums;

namespace Application.DTOs.Payment;

// TestCard: "ok" → муваффақ, "fail" → 402. Рақами корти ҳақиқӣ ҳеҷ гоҳ пурсида намешавад
public record PayDto(PaymentMethod Method, string? TestCard);

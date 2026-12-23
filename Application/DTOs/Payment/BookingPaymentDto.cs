namespace Application.DTOs.Payment;

// Кассир кодҳоро аз ҳамин ҷо ба мизоҷи бе аккаунт медиҳад
public record BookingPaymentDto(int PaymentId, int BookingId, decimal Amount, List<PaidTicketDto> Tickets);

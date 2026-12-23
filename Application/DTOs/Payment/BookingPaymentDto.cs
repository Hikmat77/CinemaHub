namespace Application.DTOs.Payment;

public record BookingPaymentDto(int PaymentId, int BookingId, decimal Amount, List<PaidTicketDto> Tickets);

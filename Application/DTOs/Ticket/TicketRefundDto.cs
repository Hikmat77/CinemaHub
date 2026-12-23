namespace Application.DTOs.Ticket;

public record TicketRefundDto(int Id, int? UserId, int PaymentId, decimal PricePaid);

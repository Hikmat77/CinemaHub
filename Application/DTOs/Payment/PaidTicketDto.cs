namespace Application.DTOs.Payment;

public record PaidTicketDto(int Id, string Code, int Row, int Number, decimal PricePaid);

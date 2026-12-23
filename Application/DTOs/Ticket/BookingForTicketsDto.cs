namespace Application.DTOs.Ticket;

public record BookingForTicketsDto(int? UserId, decimal TotalPrice, decimal FinalPrice, List<SeatForTicketDto> Seats);

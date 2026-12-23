namespace Application.DTOs.Booking;

public record BestSeatsDto(bool Together, decimal TotalPrice, List<BookingSeatDto> Seats);

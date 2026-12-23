namespace Application.DTOs.Screening;

public record ApproveScreeningDto(int HallId, decimal PricePerSeat, int MinSeats, DateTime Deadline);

using Domain.Enums;

namespace Application.DTOs.PriceRule;

public record GetPriceRuleDto(
    int Id,
    string Name,
    int? CinemaId,
    string? CinemaName,
    WeekDays Days,
    TimeOnly? FromTime,
    TimeOnly? ToTime,
    SeatType? SeatType,
    int Percent,
    bool IsActive);

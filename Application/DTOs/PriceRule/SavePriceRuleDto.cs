using Domain.Enums;

namespace Application.DTOs.PriceRule;

public record SavePriceRuleDto(
    string Name,
    int? CinemaId,
    WeekDays Days,
    TimeOnly? FromTime,
    TimeOnly? ToTime,
    SeatType? SeatType,
    int Percent,
    bool? IsActive = null);

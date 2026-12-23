using Domain.Enums;

namespace Application.DTOs.TicketMarket;

public record GetListingDto(
    int Id,
    int TicketId,
    int ShowtimeId,
    string MovieTitle,
    int CinemaId,
    string CinemaName,
    string HallName,
    DateTime StartsAt,
    int Row,
    int Number,
    SeatType SeatType,
    decimal Price,
    decimal OriginalPrice,
    int SellerId,
    ListingStatus Status,
    DateTime CreatedAt,
    DateTime? SoldAt);

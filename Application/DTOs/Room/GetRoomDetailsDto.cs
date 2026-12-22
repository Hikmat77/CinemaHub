using Domain.Enums;

namespace Application.DTOs.Room;

public record GetRoomDetailsDto(
    int Id, string Code, string Name, int OwnerId, RoomStatus Status, int? SelectedShowtimeId, int? MyVoteOptionId,
    List<RoomMemberDto> Members, List<RoomOptionDto> Options);

// HasSeats → ҷой гирифт, HasPaid → пардохт кард
public record RoomMemberDto(
    int UserId, string FullName, bool IsOwner, bool HasVoted, bool HasSeats, bool HasPaid, List<string> Seats);

public record RoomOptionDto(
    int Id, int ShowtimeId, string MovieTitle, string CinemaName, string HallName, DateTime StartsAt,
    decimal BasePrice, int Votes);

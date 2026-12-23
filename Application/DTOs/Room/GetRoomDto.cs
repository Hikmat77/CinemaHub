using Domain.Enums;

namespace Application.DTOs.Room;

public record GetRoomDto(
    int Id, string Code, string Name, int OwnerId, RoomStatus Status, int? SelectedShowtimeId, int MembersCount);

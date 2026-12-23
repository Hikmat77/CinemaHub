using Domain.Entities;

namespace Application.Interfaces;

public interface IRoomRepository
{
    Task LockAsync(string code);
    Task<Room?> GetByCodeAsync(string code);
    Task<Room?> GetDetailsAsync(string code);
    Task<List<Room>> GetMyAsync(int userId);
    Task<bool> CodeExistsAsync(string code);
    Task<List<RoomVote>> GetVotesAsync(int roomId);
    Task<List<Booking>> GetActiveBookingsAsync(int roomId);
    Task<Showtime?> GetShowtimeAsync(int showtimeId);
    Task AddAsync(Room room);
    void AddVote(RoomVote vote);
    void RemoveVote(RoomVote vote);
    void RemoveMember(RoomMember member);
    void RemoveOption(RoomOption option);
    Task SaveAsync();
}

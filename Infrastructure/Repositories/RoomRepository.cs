using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class RoomRepository(AppDbContext context) : IRoomRepository
{
    private readonly AppDbContext _context = context;

    // Амалҳои якбора дар як хона навбат мепоянд (масалан, нафари 10-ум ва 11-ум)
    public Task LockAsync(string code) =>
        _context.Database.ExecuteSqlAsync($"SELECT 1 FROM \"Rooms\" WHERE \"Code\" = {code} FOR UPDATE");

    public Task<Room?> GetByCodeAsync(string code) =>
        _context.Rooms.Include(x => x.Members).Include(x => x.Options).ThenInclude(x => x.Showtime)
            .FirstOrDefaultAsync(x => x.Code == code);

    public Task<Room?> GetDetailsAsync(string code) =>
        _context.Rooms.AsNoTracking().AsSplitQuery()
            .Include(x => x.Members).ThenInclude(x => x.User)
            .Include(x => x.Options).ThenInclude(x => x.Showtime).ThenInclude(x => x.Movie)
            .Include(x => x.Options).ThenInclude(x => x.Showtime).ThenInclude(x => x.Hall).ThenInclude(x => x.Cinema)
            .FirstOrDefaultAsync(x => x.Code == code);

    public Task<List<Room>> GetMyAsync(int userId) =>
        _context.Rooms.AsNoTracking().Include(x => x.Members)
            .Where(x => x.Members.Any(m => m.UserId == userId)).OrderByDescending(x => x.Id).ToListAsync();

    public Task<bool> CodeExistsAsync(string code) => _context.Rooms.AnyAsync(x => x.Code == code);

    public Task<List<RoomVote>> GetVotesAsync(int roomId) =>
        _context.RoomVotes.Where(x => x.RoomId == roomId).ToListAsync();

    public Task<List<Booking>> GetActiveBookingsAsync(int roomId) =>
        _context.Bookings.AsNoTracking()
            .Include(x => x.Seats.Where(s => s.IsActive)).ThenInclude(x => x.Seat)
            .Where(x => x.RoomId == roomId &&
                (x.Status == BookingStatus.Pending || x.Status == BookingStatus.Paid) &&
                x.Seats.Any(s => s.IsActive))
            .ToListAsync();

    public Task<Showtime?> GetShowtimeAsync(int showtimeId) =>
        _context.Showtimes.AsNoTracking().FirstOrDefaultAsync(x => x.Id == showtimeId);

    public async Task AddAsync(Room room) { _context.Rooms.Add(room); await _context.SaveChangesAsync(); }
    public void AddVote(RoomVote vote) => _context.RoomVotes.Add(vote);
    public void RemoveVote(RoomVote vote) => _context.RoomVotes.Remove(vote);
    public void RemoveMember(RoomMember member) => _context.RoomMembers.Remove(member);
    public void RemoveOption(RoomOption option) => _context.RoomOptions.Remove(option); // овозҳо бо Cascade мераванд
    public Task SaveAsync() => _context.SaveChangesAsync();
}

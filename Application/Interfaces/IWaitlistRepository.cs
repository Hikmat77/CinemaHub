using Application.DTOs.Waitlist;
using Domain.Entities;

namespace Application.Interfaces;

public interface IWaitlistRepository
{
    Task<List<GetWaitlistEntryDto>> GetMyAsync(int userId);
    Task LockAsync(int showtimeId);
    Task<bool> IsWaitingAsync(int showtimeId, int userId);
    Task ReplaceAsync(WaitlistEntry entry);
    Task<bool> DeleteAsync(int id, int userId);
    Task<WaitlistEntry?> GetFirstWaitingAsync(int showtimeId);
    Task<bool> TryMarkNotifiedAsync(int id);
}

using Application.Common;
using Application.DTOs.Loyalty;
using Domain.Entities;

namespace Application.Interfaces;

public interface ILoyaltyRepository
{
    Task<LoyaltyAccount?> GetAsync(int userId);
    Task<int> CountHistoryAsync(int userId);
    Task<List<GetBonusTransactionDto>> GetHistoryAsync(int userId, PagedFilter filter);

    Task EnsureAsync(int userId);
    Task<LoyaltyAccount?> LockAsync(int userId);
    Task LockReturnsAsync();
    Task<List<BonusTransaction>> GetByBookingAsync(int bookingId);
    Task<int> GetUserIdAsync(int accountId);
    Task AddTransactionAsync(BonusTransaction transaction);
}

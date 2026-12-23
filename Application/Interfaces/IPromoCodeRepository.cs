using Domain.Entities;

namespace Application.Interfaces;

public interface IPromoCodeRepository
{
    Task<List<PromoCode>> GetAllAsync();
    Task<PromoCode?> GetByIdAsync(int id);
    Task<PromoCode?> GetByCodeAsync(string code);
    Task<bool> CodeExistsAsync(string code, int exceptId);
    Task AddAsync(PromoCode promoCode);
    Task SaveAsync();

    Task<bool> TryUseAsync(string code);
    Task<bool> IsUsedByAsync(int promoCodeId, int userId);
    Task AddUsageAsync(PromoCodeUsage usage);
    Task ReleaseAsync(int bookingId);
}

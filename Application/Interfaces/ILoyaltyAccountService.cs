using Application.Common;
using Application.DTOs.Loyalty;

namespace Application.Interfaces;

public interface ILoyaltyAccountService
{
    Task<GenericResponse<GetLoyaltyDto>> GetMyAsync();
    Task<PagedResponse<GetBonusTransactionDto>> GetMyHistoryAsync(PagedFilter filter);
}

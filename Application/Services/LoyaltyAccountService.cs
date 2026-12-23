using Application.Common;
using Application.Contracts;
using Application.DTOs.Loyalty;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

public class LoyaltyAccountService(ILoyaltyRepository repository, ICurrentUser currentUser) : ILoyaltyAccountService
{
    private const string LoginRequired = "Аввал ба система дароед";

    private readonly ILoyaltyRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;

    public async Task<GenericResponse<GetLoyaltyDto>> GetMyAsync()
    {
        if (_currentUser.UserId is not { } userId) return GenericResponse<GetLoyaltyDto>.Fail(LoginRequired, 401);

        var account = await _repository.GetAsync(userId) ?? new LoyaltyAccount();
        return GenericResponse<GetLoyaltyDto>.Ok(new GetLoyaltyDto(
            account.Balance, account.TotalSpent, account.Level, LoyaltyRules.GetBonusPercent(account.Level)));
    }

    public async Task<PagedResponse<GetBonusTransactionDto>> GetMyHistoryAsync(PagedFilter filter)
    {
        if (_currentUser.UserId is not { } userId)
            return PagedResponse<GetBonusTransactionDto>.Fail(LoginRequired, 401);

        var totalCount = await _repository.CountHistoryAsync(userId);
        var items = await _repository.GetHistoryAsync(userId, filter);
        return PagedResponse<GetBonusTransactionDto>.Ok(items, totalCount, filter);
    }
}

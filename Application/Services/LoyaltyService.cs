using Application.Common;
using Application.Contracts;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class LoyaltyService(ILoyaltyRepository repository) : ILoyaltyService
{
    private readonly ILoyaltyRepository _repository = repository;

    public async Task<GenericResponse<decimal>> SpendAsync(int userId, int bookingId, decimal amount)
    {
        if (amount <= 0 || amount != Math.Round(amount, 2))
            return GenericResponse<decimal>.Fail("Маблағи бонус нодуруст аст");

        var account = await _repository.LockAsync(userId);
        if (account is null || account.Balance < amount)
            return GenericResponse<decimal>.Fail("Бонуси шумо намерасад", 409);

        account.Balance -= amount;
        await _repository.AddTransactionAsync(new BonusTransaction
        {
            LoyaltyAccountId = account.Id, Type = BonusType.Spend, Amount = amount, BookingId = bookingId
        });
        return GenericResponse<decimal>.Ok(amount);
    }

    public async Task ReturnAsync(int bookingId)
    {
        var spent = (await _repository.GetByBookingAsync(bookingId)).FirstOrDefault(x => x.Type == BonusType.Spend);
        if (spent is null) return;

        await _repository.LockReturnsAsync();
        var account = (await _repository.LockAsync(await _repository.GetUserIdAsync(spent.LoyaltyAccountId)))!;
        if ((await _repository.GetByBookingAsync(bookingId)).Any(x => x.Type == BonusType.Return)) return;

        account.Balance += spent.Amount;
        await _repository.AddTransactionAsync(new BonusTransaction
        {
            LoyaltyAccountId = account.Id, Type = BonusType.Return, Amount = spent.Amount, BookingId = bookingId
        });
    }

    public async Task EarnAsync(int userId, int ticketId, decimal amount)
    {
        if (amount <= 0) return;

        await _repository.EnsureAsync(userId);
        var account = (await _repository.LockAsync(userId))!;
        var bonus = Math.Round(
            amount * LoyaltyRules.GetBonusPercent(account.Level) / 100, 2, MidpointRounding.AwayFromZero);

        account.Balance += bonus;
        account.TotalSpent += amount;
        account.Level = LoyaltyRules.GetLevel(account.TotalSpent);
        await _repository.AddTransactionAsync(new BonusTransaction
        {
            LoyaltyAccountId = account.Id, Type = BonusType.Earn, Amount = bonus, TicketId = ticketId
        });
    }
}

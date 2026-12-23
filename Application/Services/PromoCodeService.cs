using Application.Common;
using Application.Contracts;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

public class PromoCodeService(IPromoCodeRepository repository) : IPromoCodeService
{
    private readonly IPromoCodeRepository _repository = repository;

    public async Task<GenericResponse<decimal>> ApplyAsync(string code, int userId, int bookingId, decimal total)
    {
        code = PromoCodeRules.Normalize(code);
        var used = await _repository.TryUseAsync(code);
        var promoCode = await _repository.GetByCodeAsync(code);
        if (!used)
        {
            var error = PromoCodeRules.Check(promoCode) ?? ("Промокод тамом шуд", 409);
            return GenericResponse<decimal>.Fail(error.Message, error.Code);
        }

        if (await _repository.IsUsedByAsync(promoCode!.Id, userId))
            return GenericResponse<decimal>.Fail("Шумо ин промокодро аллакай истифода кардаед", 409);

        await _repository.AddUsageAsync(
            new PromoCodeUsage { PromoCodeId = promoCode.Id, UserId = userId, BookingId = bookingId });
        return GenericResponse<decimal>.Ok(
            Math.Round(total * promoCode.DiscountPercent / 100, 2, MidpointRounding.AwayFromZero));
    }

    public Task ReleaseAsync(int bookingId) => _repository.ReleaseAsync(bookingId);
}

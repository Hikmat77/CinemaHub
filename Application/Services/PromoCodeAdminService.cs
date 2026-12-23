using Application.Common;
using Application.Contracts;
using Application.DTOs.PromoCode;
using Application.DTOs.User;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

public class PromoCodeAdminService(IPromoCodeRepository repository, ICurrentUser currentUser) : IPromoCodeAdminService
{
    private readonly IPromoCodeRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;

    public async Task<GenericResponse<List<GetPromoCodeDto>>> GetAllAsync()
    {
        var promoCodes = await _repository.GetAllAsync();
        return GenericResponse<List<GetPromoCodeDto>>.Ok(promoCodes.Select(ToDto).ToList());
    }

    public async Task<GenericResponse<CheckPromoCodeDto>> CheckAsync(string? code)
    {
        if (_currentUser.UserId is not { } userId)
            return GenericResponse<CheckPromoCodeDto>.Fail("Аввал ба система дароед", 401);
        if (string.IsNullOrWhiteSpace(code)) return GenericResponse<CheckPromoCodeDto>.Fail("Код ҳатмист");

        var promoCode = await _repository.GetByCodeAsync(PromoCodeRules.Normalize(code));
        var error = PromoCodeRules.Check(promoCode);
        if (error is not null) return GenericResponse<CheckPromoCodeDto>.Fail(error.Value.Message, error.Value.Code);
        if (await _repository.IsUsedByAsync(promoCode!.Id, userId))
            return GenericResponse<CheckPromoCodeDto>.Fail("Шумо ин промокодро аллакай истифода кардаед", 409);

        return GenericResponse<CheckPromoCodeDto>.Ok(
            new CheckPromoCodeDto(promoCode.Code, promoCode.DiscountPercent, promoCode.ValidTo));
    }

    public async Task<GenericResponse<GetPromoCodeDto>> CreateAsync(SavePromoCodeDto dto)
    {
        var code = PromoCodeRules.Normalize(dto.Code);
        if (await _repository.CodeExistsAsync(code, 0)) return Fail("Чунин промокод аллакай ҳаст", 409);

        var promoCode = new PromoCode();
        Fill(promoCode, code, dto);
        await _repository.AddAsync(promoCode);
        return GenericResponse<GetPromoCodeDto>.Ok(ToDto(promoCode), "Промокод сохта шуд", 201);
    }

    public async Task<GenericResponse<GetPromoCodeDto>> UpdateAsync(int id, SavePromoCodeDto dto)
    {
        var promoCode = await _repository.GetByIdAsync(id);
        if (promoCode is null) return Fail("Промокод ёфт нашуд", 404);

        var code = PromoCodeRules.Normalize(dto.Code);
        if (await _repository.CodeExistsAsync(code, id)) return Fail("Чунин промокод аллакай ҳаст", 409);
        if (dto.MaxUses < promoCode.UsedCount)
            return Fail($"Промокод аллакай {promoCode.UsedCount} бор истифода шудааст", 409);

        Fill(promoCode, code, dto);
        await _repository.SaveAsync();
        return GenericResponse<GetPromoCodeDto>.Ok(ToDto(promoCode), "Промокод иваз шуд");
    }

    public async Task<GenericResponse<GetPromoCodeDto>> SetActiveAsync(int id, SetActiveDto dto)
    {
        var promoCode = await _repository.GetByIdAsync(id);
        if (promoCode is null) return Fail("Промокод ёфт нашуд", 404);

        promoCode.IsActive = dto.IsActive!.Value;
        await _repository.SaveAsync();
        return GenericResponse<GetPromoCodeDto>.Ok(
            ToDto(promoCode), promoCode.IsActive ? "Промокод фаъол шуд" : "Промокод хомӯш шуд");
    }

    private static void Fill(PromoCode promoCode, string code, SavePromoCodeDto dto)
    {
        promoCode.Code = code;
        promoCode.DiscountPercent = dto.DiscountPercent;
        promoCode.ValidFrom = dto.ValidFrom.ToUniversalTime();
        promoCode.ValidTo = dto.ValidTo.ToUniversalTime();
        promoCode.MaxUses = dto.MaxUses;
    }

    private static GenericResponse<GetPromoCodeDto> Fail(string message, int statusCode) =>
        GenericResponse<GetPromoCodeDto>.Fail(message, statusCode);

    private static GetPromoCodeDto ToDto(PromoCode x) => new(
        x.Id, x.Code, x.DiscountPercent, x.ValidFrom, x.ValidTo, x.MaxUses, x.UsedCount, x.IsActive);
}

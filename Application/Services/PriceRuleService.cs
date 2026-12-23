using Application.Common;
using Application.Contracts;
using Application.DTOs.PriceRule;
using Application.Interfaces;
using Domain.Constants;
using Domain.Entities;

namespace Application.Services;

public class PriceRuleService(IPriceRuleRepository repository, ICurrentUser currentUser) : IPriceRuleService
{
    private readonly IPriceRuleRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;

    private bool IsSuperAdmin => _currentUser.IsInRole(Roles.SuperAdmin);

    public async Task<GenericResponse<List<GetPriceRuleDto>>> GetAllAsync()
    {
        if (!IsSuperAdmin && _currentUser.CinemaId is null)
            return GenericResponse<List<GetPriceRuleDto>>.Fail("Шумо ба ягон филиал вобаста нестед", 403);

        var rules = await _repository.GetAllAsync(IsSuperAdmin ? null : _currentUser.CinemaId);
        return GenericResponse<List<GetPriceRuleDto>>.Ok(rules);
    }

    public async Task<GenericResponse<GetPriceRuleDto>> CreateAsync(SavePriceRuleDto dto)
    {
        var error = await CheckCinemaAsync(dto.CinemaId);
        if (error is not null) return error;

        var rule = new PriceRule();
        Fill(rule, dto);
        await _repository.AddAsync(rule);
        return GenericResponse<GetPriceRuleDto>.Ok((await _repository.GetDtoAsync(rule.Id))!, "Қоида сохта шуд", 201);
    }

    public async Task<GenericResponse<GetPriceRuleDto>> UpdateAsync(int id, SavePriceRuleDto dto)
    {
        var rule = await _repository.GetByIdAsync(id);
        if (rule is null) return Fail("Қоида ёфт нашуд", 404);
        if (!CanManage(rule.CinemaId)) return Fail("Шумо ин қоидаро иваз карда наметавонед", 403);

        var error = await CheckCinemaAsync(dto.CinemaId);
        if (error is not null) return error;

        Fill(rule, dto);
        await _repository.SaveAsync();
        return GenericResponse<GetPriceRuleDto>.Ok((await _repository.GetDtoAsync(id))!, "Қоида иваз шуд");
    }

    public async Task<GenericResponse<bool>> DeleteAsync(int id)
    {
        var rule = await _repository.GetByIdAsync(id);
        if (rule is null) return GenericResponse<bool>.Fail("Қоида ёфт нашуд", 404);
        if (!CanManage(rule.CinemaId))
            return GenericResponse<bool>.Fail("Шумо ин қоидаро нест карда наметавонед", 403);

        await _repository.DeleteAsync(rule);
        return GenericResponse<bool>.Ok(true, "Қоида нест шуд");
    }

    // CinemaId = null → қоида барои ҳамаи филиалҳо, онро фақат SuperAdmin идора мекунад
    private bool CanManage(int? cinemaId) =>
        cinemaId is null ? IsSuperAdmin : _currentUser.CanManageCinema(cinemaId.Value);

    private async Task<GenericResponse<GetPriceRuleDto>?> CheckCinemaAsync(int? cinemaId)
    {
        if (!CanManage(cinemaId))
            return Fail(cinemaId is null
                ? "Қоидаи ҳамаи филиалҳоро фақат SuperAdmin месозад"
                : "Ин филиали шумо нест", 403);
        if (cinemaId is not null && !await _repository.CinemaExistsAsync(cinemaId.Value))
            return Fail("Кинотеатр ёфт нашуд", 404);
        return null;
    }

    private static void Fill(PriceRule rule, SavePriceRuleDto dto)
    {
        rule.Name = dto.Name.Trim();
        rule.CinemaId = dto.CinemaId;
        rule.Days = dto.Days;
        rule.FromTime = dto.FromTime;
        rule.ToTime = dto.ToTime;
        rule.SeatType = dto.SeatType;
        rule.Percent = dto.Percent;
        rule.IsActive = dto.IsActive;
    }

    private static GenericResponse<GetPriceRuleDto> Fail(string message, int statusCode) =>
        GenericResponse<GetPriceRuleDto>.Fail(message, statusCode);
}

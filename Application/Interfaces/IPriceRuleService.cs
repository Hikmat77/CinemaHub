using Application.Common;
using Application.DTOs.PriceRule;

namespace Application.Interfaces;

public interface IPriceRuleService
{
    Task<GenericResponse<List<GetPriceRuleDto>>> GetAllAsync();
    Task<GenericResponse<GetPriceRuleDto>> CreateAsync(SavePriceRuleDto dto);
    Task<GenericResponse<GetPriceRuleDto>> UpdateAsync(int id, SavePriceRuleDto dto);
    Task<GenericResponse<bool>> DeleteAsync(int id);
}

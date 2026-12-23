using Application.Common;
using Application.DTOs.PromoCode;
using Application.DTOs.User;

namespace Application.Interfaces;

public interface IPromoCodeAdminService
{
    Task<GenericResponse<List<GetPromoCodeDto>>> GetAllAsync();
    Task<GenericResponse<CheckPromoCodeDto>> CheckAsync(string? code);
    Task<GenericResponse<GetPromoCodeDto>> CreateAsync(SavePromoCodeDto dto);
    Task<GenericResponse<GetPromoCodeDto>> UpdateAsync(int id, SavePromoCodeDto dto);
    Task<GenericResponse<GetPromoCodeDto>> SetActiveAsync(int id, SetActiveDto dto);
}

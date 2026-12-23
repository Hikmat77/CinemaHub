using Application.Common;
using Application.DTOs.FoodOrder;
using Application.DTOs.Payment;

namespace Application.Interfaces;

public interface IFoodOrderService
{
    Task<GenericResponse<GetFoodOrderDto>> CreateAsync(CreateFoodOrderDto dto);
    Task<GenericResponse<GetFoodOrderDto>> PayAsync(int id, PayDto dto);
    Task<GenericResponse<List<GetFoodOrderDto>>> GetMyAsync();
    Task<GenericResponse<List<GetFoodOrderDto>>> GetByCinemaAsync(int cinemaId);
    Task<GenericResponse<GetFoodOrderDto>> ChangeStatusAsync(int id, UpdateFoodOrderStatusDto dto);
}

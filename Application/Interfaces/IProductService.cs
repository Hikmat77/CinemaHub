using Application.Common;
using Application.DTOs.Product;

namespace Application.Interfaces;

public interface IProductService
{
    Task<GenericResponse<List<GetProductDto>>> GetAllAsync(ProductFilter filter);
    Task<GenericResponse<GetProductDto>> CreateAsync(CreateProductDto dto);
    Task<GenericResponse<GetProductDto>> UpdateAsync(int id, UpdateProductDto dto);
    Task<GenericResponse<GetProductDto>> ChangeStockAsync(int id, ChangeStockDto dto);
    Task<GenericResponse<bool>> DeleteAsync(int id);
}

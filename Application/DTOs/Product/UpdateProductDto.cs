using Domain.Enums;

namespace Application.DTOs.Product;

public record UpdateProductDto(string Name, ProductCategory Category, decimal Price, bool IsActive);

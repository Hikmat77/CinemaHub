using Domain.Enums;

namespace Application.DTOs.Product;

public record CreateProductDto(int CinemaId, string Name, ProductCategory Category, decimal Price, int Stock);

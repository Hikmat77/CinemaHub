using Domain.Enums;

namespace Application.DTOs.Product;

public record GetProductDto(
    int Id, int CinemaId, string Name, ProductCategory Category, decimal Price, int Stock, bool IsActive);

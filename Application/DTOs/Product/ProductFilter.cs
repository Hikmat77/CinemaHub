using Domain.Enums;

namespace Application.DTOs.Product;

public class ProductFilter
{
    public int? CinemaId { get; set; }
    public ProductCategory? Category { get; set; }
}

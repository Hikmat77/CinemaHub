using Application.Common;
using Application.Contracts;
using Application.DTOs.Product;
using Application.Interfaces;
using Domain.Constants;
using Domain.Entities;

namespace Application.Services;

public class ProductService(
    IProductRepository repository,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork) : IProductService
{
    private readonly IProductRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public async Task<GenericResponse<List<GetProductDto>>> GetAllAsync(ProductFilter filter)
    {
        var withInactive = filter.CinemaId is not null && CanManage(filter.CinemaId.Value);
        return GenericResponse<List<GetProductDto>>.Ok(await _repository.GetAllAsync(filter, withInactive));
    }

    public async Task<GenericResponse<GetProductDto>> CreateAsync(CreateProductDto dto)
    {
        if (!CanManage(dto.CinemaId)) return Fail("Ин филиали шумо нест", 403);
        if (!await _repository.CinemaIsActiveAsync(dto.CinemaId)) return Fail("Кинотеатр ёфт нашуд", 404);

        var name = dto.Name.Trim();
        if (await _repository.NameExistsAsync(dto.CinemaId, name, 0)) return Fail("Чунин маҳсулот аллакай ҳаст", 409);

        var product = new Product
        {
            CinemaId = dto.CinemaId, Name = name, Category = dto.Category, Price = dto.Price, Stock = dto.Stock
        };
        await _repository.AddAsync(product);
        return GenericResponse<GetProductDto>.Ok(ToDto(product), "Маҳсулот сохта шуд", 201);
    }

    public async Task<GenericResponse<GetProductDto>> UpdateAsync(int id, UpdateProductDto dto)
    {
        var product = await _repository.GetByIdAsync(id);
        if (product is null) return Fail("Маҳсулот ёфт нашуд", 404);
        if (!CanManage(product.CinemaId)) return Fail("Ин филиали шумо нест", 403);

        var name = dto.Name.Trim();
        if (await _repository.NameExistsAsync(product.CinemaId, name, id))
            return Fail("Чунин маҳсулот аллакай ҳаст", 409);

        product.Name = name;
        product.Category = dto.Category;
        product.Price = dto.Price;
        product.IsActive = dto.IsActive;
        await _repository.SaveAsync();
        return GenericResponse<GetProductDto>.Ok(ToDto(product), "Маҳсулот иваз шуд");
    }

    public Task<GenericResponse<GetProductDto>> ChangeStockAsync(int id, ChangeStockDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            await _repository.LockAsync(id);
            var product = await _repository.GetByIdAsync(id);
            if (product is null) return Fail("Маҳсулот ёфт нашуд", 404);
            if (!CanManage(product.CinemaId)) return Fail("Ин филиали шумо нест", 403);
            if (product.Stock + dto.Change < 0) return Fail($"Дар анбор фақат {product.Stock} дона ҳаст", 409);

            product.Stock += dto.Change;
            await _repository.SaveAsync();
            return GenericResponse<GetProductDto>.Ok(ToDto(product), "Анбор иваз шуд");
        });

    public async Task<GenericResponse<bool>> DeleteAsync(int id)
    {
        var product = await _repository.GetByIdAsync(id);
        if (product is null) return GenericResponse<bool>.Fail("Маҳсулот ёфт нашуд", 404);
        if (!CanManage(product.CinemaId)) return GenericResponse<bool>.Fail("Ин филиали шумо нест", 403);

        product.IsActive = false;
        await _repository.SaveAsync();
        return GenericResponse<bool>.Ok(true, "Маҳсулот аз меню гирифта шуд");
    }

    private bool CanManage(int cinemaId) =>
        Roles.Managers.Split(',').Any(_currentUser.IsInRole) && _currentUser.CanManageCinema(cinemaId);

    private static GenericResponse<GetProductDto> Fail(string message, int statusCode) =>
        GenericResponse<GetProductDto>.Fail(message, statusCode);

    private static GetProductDto ToDto(Product x) =>
        new(x.Id, x.CinemaId, x.Name, x.Category, x.Price, x.Stock, x.IsActive);
}

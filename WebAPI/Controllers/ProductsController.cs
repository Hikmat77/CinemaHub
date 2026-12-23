using Application.DTOs.Product;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class ProductsController(IProductService service) : BaseController
{
    private readonly IProductService _service = service;

    [HttpGet, AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] ProductFilter filter) =>
        Result(await _service.GetAllAsync(filter));

    [HttpPost, Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Create(CreateProductDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Update(int id, UpdateProductDto dto) =>
        Result(await _service.UpdateAsync(id, dto));

    [HttpPatch("{id:int}/stock"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> ChangeStock(int id, ChangeStockDto dto) =>
        Result(await _service.ChangeStockAsync(id, dto));

    [HttpDelete("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Delete(int id) => Result(await _service.DeleteAsync(id));
}

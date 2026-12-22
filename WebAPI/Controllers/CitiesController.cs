using Application.DTOs.City;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class CitiesController(ICityService service) : BaseController
{
    private readonly ICityService _service = service;

    [HttpGet, AllowAnonymous]
    public async Task<IActionResult> GetAll() => Result(await _service.GetAllAsync());

    [HttpGet("{id:int}"), AllowAnonymous]
    public async Task<IActionResult> GetById(int id) => Result(await _service.GetByIdAsync(id));

    [HttpPost, Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> Create(SaveCityDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> Update(int id, SaveCityDto dto) => Result(await _service.UpdateAsync(id, dto));

    [HttpDelete("{id:int}"), Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> Delete(int id) => Result(await _service.DeleteAsync(id));
}

using Application.DTOs.Hall;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class HallsController(IHallService service) : BaseController
{
    private readonly IHallService _service = service;

    [HttpGet("cinema/{cinemaId:int}"), AllowAnonymous]
    public async Task<IActionResult> GetByCinema(int cinemaId) => Result(await _service.GetByCinemaAsync(cinemaId));

    [HttpGet("{id:int}"), AllowAnonymous]
    public async Task<IActionResult> GetById(int id) => Result(await _service.GetByIdAsync(id));

    [HttpPost, Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Create(CreateHallDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Update(int id, UpdateHallDto dto) => Result(await _service.UpdateAsync(id, dto));

    [HttpDelete("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Delete(int id) => Result(await _service.DeleteAsync(id));
}

using Application.DTOs.Showtime;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class ShowtimesController(IShowtimeService service) : BaseController
{
    private readonly IShowtimeService _service = service;

    [HttpGet, AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] ShowtimeFilter filter) =>
        Result(await _service.GetAllAsync(filter));

    [HttpGet("{id:int}"), AllowAnonymous]
    public async Task<IActionResult> GetById(int id) => Result(await _service.GetByIdAsync(id));

    [HttpPost, Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Create(SaveShowtimeDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Update(int id, SaveShowtimeDto dto) =>
        Result(await _service.UpdateAsync(id, dto));

    [HttpPatch("{id:int}/cancel"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Cancel(int id, CancelShowtimeDto dto) =>
        Result(await _service.CancelAsync(id, dto));
}

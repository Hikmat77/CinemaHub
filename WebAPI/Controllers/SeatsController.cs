using Application.DTOs.Seat;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class SeatsController(IHallService service) : BaseController
{
    private readonly IHallService _service = service;

    [HttpGet("hall/{hallId:int}"), AllowAnonymous]
    public async Task<IActionResult> GetByHall(int hallId) => Result(await _service.GetSeatsAsync(hallId));

    [HttpPatch("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Update(int id, UpdateSeatDto dto) =>
        Result(await _service.UpdateSeatAsync(id, dto));
}

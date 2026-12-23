using Application.DTOs.Ticket;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class TicketsController(ITicketService service) : BaseController
{
    private readonly ITicketService _service = service;

    [HttpGet("my")]
    public async Task<IActionResult> GetMy() => Result(await _service.GetMyAsync());

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id) => Result(await _service.GetByIdAsync(id));

    [HttpPost("check"), Authorize(Roles = $"{Roles.SuperAdmin},{Roles.Controller}")]
    public async Task<IActionResult> Check(CheckTicketDto dto) => Result(await _service.CheckAsync(dto));

    [HttpPost("{id:int}/return")]
    public async Task<IActionResult> Return(int id) => Result(await _service.ReturnAsync(id));
}

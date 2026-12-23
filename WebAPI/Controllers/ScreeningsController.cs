using Application.DTOs.Screening;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class ScreeningsController(IScreeningService service) : BaseController
{
    private readonly IScreeningService _service = service;

    [HttpGet, AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] ScreeningFilter filter) =>
        Result(await _service.GetAllAsync(filter));

    [HttpGet("{id:int}"), AllowAnonymous]
    public async Task<IActionResult> GetById(int id) => Result(await _service.GetByIdAsync(id));

    [HttpGet("my-pledges")]
    public async Task<IActionResult> GetMyPledges() => Result(await _service.GetMyPledgesAsync());

    [HttpPost]
    public async Task<IActionResult> Propose(ProposeScreeningDto dto) => Result(await _service.ProposeAsync(dto));

    [HttpPatch("{id:int}/approve"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Approve(int id, ApproveScreeningDto dto) =>
        Result(await _service.ApproveAsync(id, dto));

    [HttpPatch("{id:int}/reject"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Reject(int id) => Result(await _service.RejectAsync(id));

    [HttpPost("{id:int}/pledges")]
    public async Task<IActionResult> Pledge(int id, CreatePledgeDto dto) =>
        Result(await _service.PledgeAsync(id, dto));
}

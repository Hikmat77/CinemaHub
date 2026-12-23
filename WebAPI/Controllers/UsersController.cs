using Application.DTOs.User;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]"), Authorize(Roles = Roles.Admins)]
public class UsersController(IUserService service) : BaseController
{
    private readonly IUserService _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] UserFilter filter) =>
        Result(await _service.GetAllAsync(filter));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id) => Result(await _service.GetByIdAsync(id));

    [HttpGet("roles")]
    public async Task<IActionResult> GetRoles() => Result(await _service.GetRolesAsync());

    [HttpPatch("{id:int}/active")]
    public async Task<IActionResult> SetActive(int id, SetActiveDto dto) =>
        Result(await _service.SetActiveAsync(id, dto));

    [HttpPatch("{id:int}/role")]
    public async Task<IActionResult> SetRole(int id, SetRoleDto dto) =>
        Result(await _service.SetRoleAsync(id, dto));

    [HttpPatch("{id:int}/unblock-booking")]
    public async Task<IActionResult> UnblockBooking(int id) => Result(await _service.UnblockBookingAsync(id));
}

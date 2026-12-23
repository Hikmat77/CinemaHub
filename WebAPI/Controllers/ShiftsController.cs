using Application.DTOs.Shift;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]"), Authorize(Roles = Staff)]
public class ShiftsController(IShiftService service) : BaseController
{
    private const string Staff = Roles.Desk + "," + Roles.Controller + "," + Roles.BarEmployee;

    private readonly IShiftService _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] ShiftFilter filter) =>
        Result(await _service.GetAllAsync(filter));

    [HttpPost, Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Create(CreateShiftDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Update(int id, UpdateShiftDto dto) =>
        Result(await _service.UpdateAsync(id, dto));

    [HttpDelete("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Delete(int id) => Result(await _service.DeleteAsync(id));
}

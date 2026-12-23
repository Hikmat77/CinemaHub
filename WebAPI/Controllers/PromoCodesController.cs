using Application.DTOs.PromoCode;
using Application.DTOs.User;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class PromoCodesController(IPromoCodeAdminService service) : BaseController
{
    private readonly IPromoCodeAdminService _service = service;

    [HttpGet, Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> GetAll() => Result(await _service.GetAllAsync());

    [HttpGet("check")]
    public async Task<IActionResult> Check([FromQuery] string? code) => Result(await _service.CheckAsync(code));

    [HttpPost, Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> Create(SavePromoCodeDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> Update(int id, SavePromoCodeDto dto) =>
        Result(await _service.UpdateAsync(id, dto));

    [HttpPatch("{id:int}/active"), Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> SetActive(int id, SetActiveDto dto) =>
        Result(await _service.SetActiveAsync(id, dto));
}

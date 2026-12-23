using Application.DTOs;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class CinemasController(ICinemaService service) : BaseController
{
    private readonly ICinemaService _service = service;

    [HttpGet, AllowAnonymous]
    public async Task<IActionResult> GetAll(int? cityId) => Result(await _service.GetAllAsync(cityId));

    [HttpGet("{id:int}"), AllowAnonymous]
    public async Task<IActionResult> GetById(int id) => Result(await _service.GetByIdAsync(id));

    [HttpPost, Authorize(Roles = Roles.SuperAdmin)]
    public async Task<IActionResult> Create(SaveCinemaDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> Update(int id, SaveCinemaDto dto) => Result(await _service.UpdateAsync(id, dto));

    [HttpPatch("{id:int}/active"), Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> SetActive(int id, SetCinemaActiveDto dto) =>
        Result(await _service.SetActiveAsync(id, dto));
}

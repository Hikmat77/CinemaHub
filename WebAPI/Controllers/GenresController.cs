using Application.DTOs;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class GenresController(IGenreService service) : BaseController
{
    private readonly IGenreService _service = service;

    [HttpGet, AllowAnonymous]
    public async Task<IActionResult> GetAll() => Result(await _service.GetAllAsync());

    [HttpPost, Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Create(SaveGenreDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Update(int id, SaveGenreDto dto) => Result(await _service.UpdateAsync(id, dto));

    [HttpDelete("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Delete(int id) => Result(await _service.DeleteAsync(id));
}

using Application.DTOs;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class MoviesController(IMovieService service) : BaseController
{
    private readonly IMovieService _service = service;

    [HttpGet, AllowAnonymous]
    public async Task<IActionResult> GetPaged([FromQuery] MovieFilter filter) => Result(await _service.GetPagedAsync(filter));

    [HttpGet("{id:int}"), AllowAnonymous]
    public async Task<IActionResult> GetById(int id) => Result(await _service.GetByIdAsync(id));

    [HttpPost, Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Create(SaveMovieDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Update(int id, SaveMovieDto dto) => Result(await _service.UpdateAsync(id, dto));

    [HttpPatch("{id:int}/status"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> SetStatus(int id, SetMovieStatusDto dto) =>
        Result(await _service.SetStatusAsync(id, dto));

    [HttpDelete("{id:int}"), Authorize(Roles = Roles.Managers)]
    public async Task<IActionResult> Delete(int id) => Result(await _service.DeleteAsync(id));
}

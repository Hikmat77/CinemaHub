using Application.Common;
using Application.DTOs;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class ReviewsController(IReviewService service) : BaseController
{
    private readonly IReviewService _service = service;

    [HttpGet("movie/{movieId:int}"), AllowAnonymous]
    public async Task<IActionResult> GetByMovie(int movieId, [FromQuery] PagedFilter filter) =>
        Result(await _service.GetByMovieAsync(movieId, filter));

    [HttpPost, Authorize]
    public async Task<IActionResult> Create(CreateReviewDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}"), Authorize]
    public async Task<IActionResult> Update(int id, UpdateReviewDto dto) => Result(await _service.UpdateAsync(id, dto));

    [HttpDelete("{id:int}"), Authorize]
    public async Task<IActionResult> Delete(int id) => Result(await _service.DeleteAsync(id));
}

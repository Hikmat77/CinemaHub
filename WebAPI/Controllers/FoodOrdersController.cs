using Application.DTOs.FoodOrder;
using Application.DTOs.Payment;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class FoodOrdersController(IFoodOrderService service) : BaseController
{
    private readonly IFoodOrderService _service = service;

    [HttpPost]
    public async Task<IActionResult> Create(CreateFoodOrderDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPost("{id:int}/pay")]
    public async Task<IActionResult> Pay(int id, PayDto dto) => Result(await _service.PayAsync(id, dto));

    [HttpGet("my")]
    public async Task<IActionResult> GetMy() => Result(await _service.GetMyAsync());

    [HttpGet("cinema/{cinemaId:int}"), Authorize(Roles = $"{Roles.Managers},{Roles.BarEmployee}")]
    public async Task<IActionResult> GetByCinema(int cinemaId) => Result(await _service.GetByCinemaAsync(cinemaId));

    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> ChangeStatus(int id, UpdateFoodOrderStatusDto dto) =>
        Result(await _service.ChangeStatusAsync(id, dto));
}

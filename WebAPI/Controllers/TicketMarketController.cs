using Application.DTOs.TicketMarket;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class TicketMarketController(ITicketMarketService service) : BaseController
{
    private readonly ITicketMarketService _service = service;

    [HttpGet]
    public async Task<IActionResult> GetOpen([FromQuery] ListingFilter filter) =>
        Result(await _service.GetOpenAsync(filter));

    [HttpGet("my")]
    public async Task<IActionResult> GetMy() => Result(await _service.GetMyAsync());

    [HttpPost]
    public async Task<IActionResult> Create(CreateListingDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPost("{id:int}/buy")]
    public async Task<IActionResult> Buy(int id, BuyTicketDto dto) => Result(await _service.BuyAsync(id, dto));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Cancel(int id) => Result(await _service.CancelAsync(id));
}

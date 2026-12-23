using Application.Common;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class LoyaltyController(ILoyaltyAccountService service) : BaseController
{
    private readonly ILoyaltyAccountService _service = service;

    [HttpGet("me")]
    public async Task<IActionResult> GetMy() => Result(await _service.GetMyAsync());

    [HttpGet("me/history")]
    public async Task<IActionResult> GetMyHistory([FromQuery] PagedFilter filter) =>
        Result(await _service.GetMyHistoryAsync(filter));
}

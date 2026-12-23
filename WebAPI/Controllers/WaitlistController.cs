using Application.DTOs.Waitlist;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class WaitlistController(IWaitlistEntryService service) : BaseController
{
    private readonly IWaitlistEntryService _service = service;

    [HttpGet("my")]
    public async Task<IActionResult> GetMy() => Result(await _service.GetMyAsync());

    [HttpPost]
    public async Task<IActionResult> Join(JoinWaitlistDto dto) => Result(await _service.JoinAsync(dto));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Leave(int id) => Result(await _service.LeaveAsync(id));
}

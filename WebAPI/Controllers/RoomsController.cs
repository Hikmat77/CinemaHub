using Application.DTOs.Room;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class RoomsController(IRoomService service) : BaseController
{
    private readonly IRoomService _service = service;

    [HttpPost]
    public async Task<IActionResult> Create(CreateRoomDto dto) => Result(await _service.CreateAsync(dto));

    [HttpGet("my")]
    public async Task<IActionResult> GetMy() => Result(await _service.GetMyAsync());

    [HttpGet("{code}")]
    public async Task<IActionResult> GetByCode(string code) => Result(await _service.GetByCodeAsync(code));

    [HttpPost("{code}/join")]
    public async Task<IActionResult> Join(string code) => Result(await _service.JoinAsync(code));

    [HttpDelete("{code}/leave")]
    public async Task<IActionResult> Leave(string code) => Result(await _service.LeaveAsync(code));

    [HttpPost("{code}/options")]
    public async Task<IActionResult> AddOption(string code, AddRoomOptionDto dto) =>
        Result(await _service.AddOptionAsync(code, dto));

    [HttpDelete("{code}/options/{optionId:int}")]
    public async Task<IActionResult> RemoveOption(string code, int optionId) =>
        Result(await _service.RemoveOptionAsync(code, optionId));

    [HttpPost("{code}/vote")]
    public async Task<IActionResult> Vote(string code, VoteDto dto) => Result(await _service.VoteAsync(code, dto));

    [HttpPost("{code}/finish-voting")]
    public async Task<IActionResult> FinishVoting(string code) => Result(await _service.FinishVotingAsync(code));

    [HttpPatch("{code}/close")]
    public async Task<IActionResult> Close(string code) => Result(await _service.CloseAsync(code));
}

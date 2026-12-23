using Application.DTOs.Booking;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class BookingsController(IBookingService service) : BaseController
{
    private readonly IBookingService _service = service;

    [HttpGet("seat-map"), AllowAnonymous]
    public async Task<IActionResult> GetSeatMap(int showtimeId) => Result(await _service.GetSeatMapAsync(showtimeId));

    [HttpGet("best-seats"), AllowAnonymous]
    public async Task<IActionResult> GetBestSeats(int showtimeId, int count = 1) =>
        Result(await _service.GetBestSeatsAsync(showtimeId, count));

    [HttpPost]
    public async Task<IActionResult> Create(CreateBookingDto dto) => Result(await _service.CreateAsync(dto));

    [HttpGet("my")]
    public async Task<IActionResult> GetMy() => Result(await _service.GetMyAsync());

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id) => Result(await _service.GetByIdAsync(id));

    [HttpGet, Authorize(Roles = Roles.Desk)]
    public async Task<IActionResult> GetAll([FromQuery] BookingFilter filter) =>
        Result(await _service.GetAllAsync(filter));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Cancel(int id) => Result(await _service.CancelAsync(id));

    [HttpPost("cash-desk"), Authorize(Roles = Roles.Desk)]
    public async Task<IActionResult> CreateAtCashDesk(CashDeskBookingDto dto) =>
        Result(await _service.CreateAtCashDeskAsync(dto));
}

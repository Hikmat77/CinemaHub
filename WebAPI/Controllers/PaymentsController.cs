using Application.DTOs.Payment;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class PaymentsController(IPaymentService service) : BaseController
{
    private readonly IPaymentService _service = service;

    [HttpPost("booking/{bookingId:int}")]
    public async Task<IActionResult> PayBooking(int bookingId, PayDto dto) =>
        Result(await _service.PayBookingAsync(bookingId, dto));

    [HttpGet("my")]
    public async Task<IActionResult> GetMy() => Result(await _service.GetMyAsync());

    [HttpGet, Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> GetAll([FromQuery] PaymentFilter filter) =>
        Result(await _service.GetAllAsync(filter));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id) => Result(await _service.GetByIdAsync(id));

    [HttpPost("{id:int}/refund"), Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> Refund(int id, RefundPaymentDto dto) =>
        Result(await _service.RefundAsync(id, dto));
}

using Application.DTOs.Report;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]"), Authorize(Roles = Roles.Admins)]
public class ReportsController(IReportService service) : BaseController
{
    private readonly IReportService _service = service;

    [HttpGet("overview")]
    public async Task<IActionResult> GetOverview() => Result(await _service.GetOverviewAsync());

    [HttpGet("revenue")]
    public async Task<IActionResult> GetRevenue([FromQuery] ReportFilter filter) =>
        Result(await _service.GetRevenueAsync(filter));

    [HttpGet("top-movies")]
    public async Task<IActionResult> GetTopMovies([FromQuery] ReportFilter filter) =>
        Result(await _service.GetTopMoviesAsync(filter));

    [HttpGet("occupancy")]
    public async Task<IActionResult> GetOccupancy([FromQuery] ReportFilter filter) =>
        Result(await _service.GetOccupancyAsync(filter));

    [HttpGet("cashiers")]
    public async Task<IActionResult> GetCashiers([FromQuery] ReportFilter filter) =>
        Result(await _service.GetCashiersAsync(filter));
}

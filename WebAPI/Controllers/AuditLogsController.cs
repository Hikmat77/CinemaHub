using Application.DTOs.AuditLog;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]"), Authorize(Roles = Roles.SuperAdmin)]
public class AuditLogsController(IAuditLogService service) : BaseController
{
    private readonly IAuditLogService _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] AuditLogFilter filter) =>
        Result(await _service.GetAllAsync(filter));
}

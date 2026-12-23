using Application.Common;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class NotificationsController(IUserNotificationService service) : BaseController
{
    private readonly IUserNotificationService _service = service;

    [HttpGet]
    public async Task<IActionResult> GetMy([FromQuery] PagedFilter filter) => Result(await _service.GetMyAsync(filter));

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount() => Result(await _service.GetUnreadCountAsync());

    [HttpPatch("{id:int}/read")]
    public async Task<IActionResult> MarkRead(int id) => Result(await _service.MarkReadAsync(id));

    [HttpPatch("read-all")]
    public async Task<IActionResult> MarkAllRead() => Result(await _service.MarkAllReadAsync());
}

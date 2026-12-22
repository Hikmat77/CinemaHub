using Application.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[ApiController, Authorize]
public abstract class BaseController : ControllerBase
{
    protected IActionResult Result<T>(GenericResponse<T> response) => StatusCode(response.StatusCode, response);
}

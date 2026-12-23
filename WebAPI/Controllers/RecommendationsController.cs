using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
public class RecommendationsController(IRecommendationService service) : BaseController
{
    private readonly IRecommendationService _service = service;

    [HttpGet]
    public async Task<IActionResult> GetMy() => Result(await _service.GetMyAsync());
}

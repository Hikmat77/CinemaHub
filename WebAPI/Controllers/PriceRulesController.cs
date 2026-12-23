using Application.DTOs.PriceRule;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]"), Authorize(Roles = Roles.Managers)]
public class PriceRulesController(IPriceRuleService service) : BaseController
{
    private readonly IPriceRuleService _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll() => Result(await _service.GetAllAsync());

    [HttpPost]
    public async Task<IActionResult> Create(SavePriceRuleDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, SavePriceRuleDto dto) =>
        Result(await _service.UpdateAsync(id, dto));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id) => Result(await _service.DeleteAsync(id));
}

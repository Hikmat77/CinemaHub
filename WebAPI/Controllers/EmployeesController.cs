using Application.DTOs.Employee;
using Application.Interfaces;
using Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/[controller]"), Authorize(Roles = Roles.Managers)]
public class EmployeesController(IEmployeeService service) : BaseController
{
    private readonly IEmployeeService _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] EmployeeFilter filter) =>
        Result(await _service.GetAllAsync(filter));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id) => Result(await _service.GetByIdAsync(id));

    [HttpPost, Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> Create(CreateEmployeeDto dto) => Result(await _service.CreateAsync(dto));

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> Update(int id, UpdateEmployeeDto dto) =>
        Result(await _service.UpdateAsync(id, dto));

    [HttpDelete("{id:int}"), Authorize(Roles = Roles.Admins)]
    public async Task<IActionResult> Delete(int id) => Result(await _service.DeleteAsync(id));
}

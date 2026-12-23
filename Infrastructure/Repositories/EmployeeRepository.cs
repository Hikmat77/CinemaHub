using Application.DTOs.Employee;
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class EmployeeRepository(AppDbContext context, UserManager<AppUser> userManager) : IEmployeeRepository
{
    private readonly AppDbContext _context = context;
    private readonly UserManager<AppUser> _userManager = userManager;

    public Task<int> CountAsync(EmployeeFilter filter) => Filter(filter).CountAsync();

    public Task<List<GetEmployeeDto>> GetPagedAsync(EmployeeFilter filter) =>
        ToDto(Filter(filter)
                .OrderBy(x => x.Id)
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize))
            .ToListAsync();

    public Task<GetEmployeeDto?> GetByIdAsync(int id) =>
        ToDto(_context.Employees.Where(x => x.Id == id)).FirstOrDefaultAsync();

    public async Task<bool> EmailExistsAsync(string email) =>
        await _userManager.FindByEmailAsync(email) is not null;

    public Task<bool> CinemaExistsAsync(int cinemaId) => _context.Cinemas.AnyAsync(x => x.Id == cinemaId);

    public Task<bool> CinemaIsActiveAsync(int cinemaId) =>
        _context.Cinemas.AnyAsync(x => x.Id == cinemaId && x.IsActive);

    public async Task<bool> CreateUserAsync(AppUser user, string password, string role)
    {
        var result = await _userManager.CreateAsync(user, password);
        if (!result.Succeeded) return false;

        var roleResult = await _userManager.AddToRoleAsync(user, role);
        return roleResult.Succeeded;
    }

    public async Task AddAsync(Employee employee)
    {
        _context.Employees.Add(employee);
        await _context.SaveChangesAsync();
    }

    public async Task UpdateAsync(int id, UpdateEmployeeDto dto)
    {
        var employee = await _context.Employees.FirstAsync(x => x.Id == id);
        employee.CinemaId = dto.CinemaId;
        employee.Position = dto.Position.Trim();
        employee.HiredAt = dto.HiredAt;
        await _context.SaveChangesAsync();

        var fullName = dto.FullName.Trim();
        var stamp = Guid.NewGuid().ToString();
        await _context.Users
            .Where(x => x.Id == employee.UserId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.FullName, fullName)
                .SetProperty(x => x.ConcurrencyStamp, stamp));
    }

    public Task LockAsync(int id) =>
        _context.Database.ExecuteSqlAsync($"""SELECT 1 FROM "Employees" WHERE "Id" = {id} FOR UPDATE""");

    public Task<bool> HasFutureShiftsAsync(int id) =>
        _context.Shifts.AnyAsync(x => x.EmployeeId == id && x.StartsAt > DateTime.UtcNow);

    private IQueryable<Employee> Filter(EmployeeFilter filter)
    {
        var query = _context.Employees.AsNoTracking();
        if (filter.CinemaId is not null) query = query.Where(x => x.CinemaId == filter.CinemaId);
        return query;
    }

    private IQueryable<GetEmployeeDto> ToDto(IQueryable<Employee> query) =>
        query.Select(x => new GetEmployeeDto(
            x.Id,
            x.UserId,
            x.User.FullName,
            x.User.Email ?? string.Empty,
            _context.Roles
                .Where(r => _context.UserRoles.Any(ur => ur.UserId == x.UserId && ur.RoleId == r.Id))
                .Select(r => r.Name!)
                .ToList(),
            x.CinemaId,
            x.Cinema.Name,
            x.Position,
            x.HiredAt,
            x.IsActive));
}

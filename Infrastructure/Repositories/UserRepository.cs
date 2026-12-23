using Application.DTOs.User;
using Application.Interfaces;
using Domain.Constants;
using Domain.Entities;
using Infrastructure.Auth;
using Infrastructure.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class UserRepository(AppDbContext context, RefreshTokenService refreshTokens) : IUserRepository
{
    private readonly AppDbContext _context = context;
    private readonly RefreshTokenService _refreshTokens = refreshTokens;

    public Task<int> CountAsync(UserFilter filter, bool onlyBranch, int? cinemaId) =>
        Filter(filter, onlyBranch, cinemaId).CountAsync();

    public Task<List<GetUserDto>> GetPagedAsync(UserFilter filter, bool onlyBranch, int? cinemaId) =>
        ToDto(Filter(filter, onlyBranch, cinemaId)
                .OrderBy(x => x.Id)
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize))
            .ToListAsync();

    public Task<GetUserDto?> GetByIdAsync(int id) =>
        ToDto(_context.Users.Where(x => x.Id == id)).FirstOrDefaultAsync();

    public async Task SetActiveAsync(int id, bool isActive)
    {
        var stamp = Guid.NewGuid().ToString();
        await _context.Users
            .Where(x => x.Id == id)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.IsActive, isActive)
                .SetProperty(x => x.ConcurrencyStamp, stamp));

        var employee = await _context.Employees.FirstOrDefaultAsync(x => x.UserId == id);
        if (employee is not null)
        {
            employee.IsActive = isActive;
            await _context.SaveChangesAsync();
        }

        if (!isActive) await _refreshTokens.RevokeAllAsync(id);
    }

    public async Task SetRoleAsync(int id, string role)
    {
        var stamp = Guid.NewGuid().ToString();
        await _context.Users
            .Where(x => x.Id == id)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.ConcurrencyStamp, stamp));

        var roleId = await _context.Roles.Where(x => x.Name == role).Select(x => x.Id).FirstAsync();
        await _context.UserRoles.Where(x => x.UserId == id).ExecuteDeleteAsync();
        _context.UserRoles.Add(new IdentityUserRole<int> { UserId = id, RoleId = roleId });
        await _context.SaveChangesAsync();
    }

    public async Task UnblockBookingAsync(int id)
    {
        await _context.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM \"AspNetUsers\" WHERE \"Id\" = {id} FOR NO KEY UPDATE");

        var now = DateTime.UtcNow;
        var stamp = Guid.NewGuid().ToString();
        await _context.Users
            .Where(x => x.Id == id)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.BookingBlockedUntil, now)
                .SetProperty(x => x.ConcurrencyStamp, stamp));
    }

    private IQueryable<AppUser> Filter(UserFilter filter, bool onlyBranch, int? cinemaId)
    {
        var query = _context.Users.AsNoTracking();

        if (onlyBranch)
            query = query.Where(x =>
                _context.Employees.Any(e => e.UserId == x.Id && e.CinemaId == cinemaId) ||
                (!_context.Employees.Any(e => e.UserId == x.Id) &&
                 _context.UserRoles.Any(ur => ur.UserId == x.Id &&
                     _context.Roles.Any(r => r.Id == ur.RoleId && r.Name == Roles.Customer))));

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var search = filter.Search.Trim().ToLower();
            query = query.Where(x => x.FullName.ToLower().Contains(search) || x.Email!.ToLower().Contains(search));
        }

        if (!string.IsNullOrEmpty(filter.Role))
            query = query.Where(x => _context.UserRoles.Any(ur =>
                ur.UserId == x.Id && _context.Roles.Any(r => r.Id == ur.RoleId && r.Name == filter.Role)));

        if (filter.IsActive is not null) query = query.Where(x => x.IsActive == filter.IsActive);

        return query;
    }

    private IQueryable<GetUserDto> ToDto(IQueryable<AppUser> query) =>
        query.Select(x => new GetUserDto(
            x.Id,
            x.FullName,
            x.Email ?? string.Empty,
            x.BirthDate,
            x.IsActive,
            x.BookingBlockedUntil,
            x.CreatedAt,
            _context.Roles
                .Where(r => _context.UserRoles.Any(ur => ur.UserId == x.Id && ur.RoleId == r.Id))
                .Select(r => r.Name!)
                .ToList(),
            _context.Employees
                .Where(e => e.UserId == x.Id)
                .Select(e => (int?)e.CinemaId)
                .FirstOrDefault()));
}

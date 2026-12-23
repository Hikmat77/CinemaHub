using Application.DTOs.Report;
using Application.Interfaces;
using Domain.Constants;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class DailyReportRepository(AppDbContext context) : IDailyReportRepository
{
    private readonly AppDbContext _context = context;

    public Task<List<AdminEmailDto>> GetAdminsAsync() =>
        _context.Employees
            .Where(x => x.IsActive && x.User.IsActive && x.User.Email != null && x.Cinema.IsActive &&
                _context.UserRoles.Any(ur => ur.UserId == x.UserId &&
                    _context.Roles.Any(r => r.Id == ur.RoleId && r.Name == Roles.Admin)))
            .Select(x => new AdminEmailDto(x.User.Email!, x.CinemaId, x.Cinema.Name))
            .ToListAsync();
}

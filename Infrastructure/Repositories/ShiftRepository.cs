using Application.DTOs.Shift;
using Application.Interfaces;
using Application.Services;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class ShiftRepository(AppDbContext context) : IShiftRepository
{
    private readonly AppDbContext _context = context;

    public Task<int> CountAsync(ShiftFilter filter, int? cinemaId) => Filter(filter, cinemaId).CountAsync();

    public Task<List<GetShiftDto>> GetPagedAsync(ShiftFilter filter, int? cinemaId) =>
        ToDto(Filter(filter, cinemaId)
                .OrderBy(x => x.StartsAt)
                .ThenBy(x => x.Id)
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize))
            .ToListAsync();

    public Task<GetShiftDto?> GetDtoByIdAsync(int id) =>
        ToDto(_context.Shifts.Where(x => x.Id == id)).FirstOrDefaultAsync();

    public Task<Shift?> GetByIdAsync(int id) => _context.Shifts.FirstOrDefaultAsync(x => x.Id == id);

    public Task<int?> GetEmployeeIdAsync(int shiftId) =>
        _context.Shifts.Where(x => x.Id == shiftId).Select(x => (int?)x.EmployeeId).FirstOrDefaultAsync();

    public Task<int?> GetEmployeeIdByUserIdAsync(int userId) =>
        _context.Employees.Where(x => x.UserId == userId).Select(x => (int?)x.Id).FirstOrDefaultAsync();

    public Task LockEmployeeAsync(int employeeId) =>
        _context.Database.ExecuteSqlAsync($"""SELECT 1 FROM "Employees" WHERE "Id" = {employeeId} FOR UPDATE""");

    public Task<bool> OverlapsAsync(int employeeId, DateTime startsAt, DateTime endsAt, int exceptId) =>
        _context.Shifts.AnyAsync(x => x.EmployeeId == employeeId && x.Id != exceptId &&
                                      x.StartsAt < endsAt && startsAt < x.EndsAt);

    public async Task AddAsync(Shift shift)
    {
        _context.Shifts.Add(shift);
        await _context.SaveChangesAsync();
    }

    public Task SaveAsync() => _context.SaveChangesAsync();

    public async Task DeleteAsync(Shift shift)
    {
        _context.Shifts.Remove(shift);
        await _context.SaveChangesAsync();
    }

    private IQueryable<Shift> Filter(ShiftFilter filter, int? cinemaId)
    {
        var query = _context.Shifts.AsNoTracking();
        if (filter.EmployeeId is not null) query = query.Where(x => x.EmployeeId == filter.EmployeeId);
        if (cinemaId is not null) query = query.Where(x => x.Employee.CinemaId == cinemaId);
        if (filter.From is not null)
        {
            var from = LocalPeriod.FromUtc(filter.From.Value);
            query = query.Where(x => x.StartsAt >= from);
        }
        if (filter.To is not null)
        {
            var to = LocalPeriod.ToUtc(filter.To.Value);
            query = query.Where(x => x.StartsAt < to);
        }
        return query;
    }

    private static IQueryable<GetShiftDto> ToDto(IQueryable<Shift> query) =>
        query.Select(x => new GetShiftDto(
            x.Id,
            x.EmployeeId,
            x.Employee.User.FullName,
            x.Employee.CinemaId,
            x.StartsAt,
            x.EndsAt,
            x.Comment));
}

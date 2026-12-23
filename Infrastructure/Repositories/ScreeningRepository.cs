using Application.DTOs.Screening;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public class ScreeningRepository(AppDbContext context) : IScreeningRepository
{
    private readonly AppDbContext _context = context;

    public Task<int> CountAsync(ScreeningFilter filter) => Filter(filter).CountAsync();

    public Task<List<GetScreeningDto>> GetPagedAsync(ScreeningFilter filter) =>
        ToDto(Filter(filter)
                .OrderBy(x => x.StartsAt).ThenBy(x => x.Id)
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize))
            .ToListAsync();

    public Task<GetScreeningDto?> GetDtoAsync(int id) =>
        ToDto(_context.ScreeningRequests.AsNoTracking().Where(x => x.Id == id)).FirstOrDefaultAsync();

    public Task<List<GetPledgeDto>> GetMyPledgesAsync(int userId) =>
        ToDto(_context.ScreeningPledges.AsNoTracking()
                .Where(x => x.UserId == userId)
                .OrderByDescending(x => x.Id))
            .ToListAsync();

    public Task<GetPledgeDto?> GetPledgeDtoAsync(int pledgeId) =>
        ToDto(_context.ScreeningPledges.AsNoTracking().Where(x => x.Id == pledgeId)).FirstOrDefaultAsync();

    public Task<ScreeningRequest?> GetByIdAsync(int id) =>
        _context.ScreeningRequests.AsNoTracking().Include(x => x.Movie).FirstOrDefaultAsync(x => x.Id == id);

    public async Task<ScreeningRequest?> LockAsync(int id)
    {
        await _context.Database.ExecuteSqlAsync(
            $"""SELECT 1 FROM "ScreeningRequests" WHERE "Id" = {id} FOR UPDATE""");
        return await _context.ScreeningRequests.Include(x => x.Movie).FirstOrDefaultAsync(x => x.Id == id);
    }

    public Task<Cinema?> GetCinemaAsync(int cinemaId) =>
        _context.Cinemas.AsNoTracking().FirstOrDefaultAsync(x => x.Id == cinemaId);

    public Task<int> CountWorkingSeatsAsync(int hallId) =>
        _context.Seats.CountAsync(x => x.HallId == hallId && !x.IsBroken);

    public Task<List<ScreeningPledge>> GetActivePledgesAsync(int screeningId) =>
        _context.ScreeningPledges
            .Where(x => x.ScreeningRequestId == screeningId && x.Status == PledgeStatus.Active)
            .OrderBy(x => x.Id)
            .ToListAsync();

    public Task<List<int>> GetExpiredIdsAsync() =>
        _context.ScreeningRequests
            .Where(x => x.Status == ScreeningStatus.Collecting && x.Deadline <= DateTime.UtcNow)
            .OrderBy(x => x.Id)
            .Select(x => x.Id)
            .ToListAsync();

    public async Task<bool> TryCollectAsync(int id, int seatsCount) =>
        await _context.ScreeningRequests
            .Where(x => x.Id == id && x.Status == ScreeningStatus.Collecting && x.Deadline > DateTime.UtcNow &&
                x.CollectedSeats + seatsCount <= _context.Seats.Count(s => s.HallId == x.HallId && !s.IsBroken))
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.CollectedSeats, x => x.CollectedSeats + seatsCount)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow)) > 0;

    public async Task<bool> TryConfirmAsync(int id, int showtimeId) =>
        await _context.ScreeningRequests
            .Where(x => x.Id == id && x.Status == ScreeningStatus.Collecting)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.Status, ScreeningStatus.Confirmed)
                .SetProperty(x => x.ShowtimeId, showtimeId)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow)) > 0;

    public async Task<bool> TryFailAsync(int id) =>
        await _context.ScreeningRequests
            .Where(x => x.Id == id && x.Status == ScreeningStatus.Collecting && x.Deadline <= DateTime.UtcNow)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.Status, ScreeningStatus.Failed)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow)) > 0;

    public async Task AddAsync(ScreeningRequest screening)
    {
        _context.ScreeningRequests.Add(screening);
        await _context.SaveChangesAsync();
    }

    public async Task AddPledgeAsync(ScreeningPledge pledge)
    {
        _context.ScreeningPledges.Add(pledge);
        await _context.SaveChangesAsync();
    }

    public Task SaveAsync() => _context.SaveChangesAsync();

    private IQueryable<ScreeningRequest> Filter(ScreeningFilter filter)
    {
        var query = _context.ScreeningRequests.AsNoTracking();
        if (filter.Status is not null) query = query.Where(x => x.Status == filter.Status);
        if (filter.CinemaId is not null) query = query.Where(x => x.CinemaId == filter.CinemaId);
        return query;
    }

    private static IQueryable<GetScreeningDto> ToDto(IQueryable<ScreeningRequest> query) =>
        query.Select(x => new GetScreeningDto(
            x.Id,
            x.MovieId,
            x.Movie.Title,
            x.CinemaId,
            x.Cinema.Name,
            x.StartsAt,
            x.HallId,
            x.Hall == null ? null : x.Hall.Name,
            x.PricePerSeat,
            x.MinSeats,
            x.CollectedSeats,
            x.Deadline,
            x.Status,
            x.ShowtimeId));

    private static IQueryable<GetPledgeDto> ToDto(IQueryable<ScreeningPledge> query) =>
        query.Select(x => new GetPledgeDto(
            x.Id,
            x.ScreeningRequestId,
            x.ScreeningRequest.Movie.Title,
            x.ScreeningRequest.Cinema.Name,
            x.ScreeningRequest.StartsAt,
            x.ScreeningRequest.Status,
            x.ScreeningRequest.ShowtimeId,
            x.SeatsCount,
            x.Amount,
            x.PaymentId,
            x.Status,
            x.CreatedAt));
}

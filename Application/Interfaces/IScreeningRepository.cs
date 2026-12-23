using Application.DTOs.Screening;
using Domain.Entities;

namespace Application.Interfaces;

public interface IScreeningRepository
{
    Task<int> CountAsync(ScreeningFilter filter);
    Task<List<GetScreeningDto>> GetPagedAsync(ScreeningFilter filter);
    Task<GetScreeningDto?> GetDtoAsync(int id);
    Task<List<GetPledgeDto>> GetMyPledgesAsync(int userId);
    Task<GetPledgeDto?> GetPledgeDtoAsync(int pledgeId);

    Task<ScreeningRequest?> GetByIdAsync(int id);
    Task<ScreeningRequest?> LockAsync(int id);
    Task<Cinema?> GetCinemaAsync(int cinemaId);
    Task<int> CountWorkingSeatsAsync(int hallId);
    Task<List<ScreeningPledge>> GetActivePledgesAsync(int screeningId);
    Task<List<int>> GetExpiredIdsAsync();

    Task<bool> TryCollectAsync(int id, int seatsCount);
    Task<bool> TryConfirmAsync(int id, int showtimeId);
    Task<bool> TryFailAsync(int id);

    Task AddAsync(ScreeningRequest screening);
    Task AddPledgeAsync(ScreeningPledge pledge);
    Task SaveAsync();
}

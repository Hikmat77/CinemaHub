using Application.Common;
using Application.Contracts;
using Application.Interfaces;

namespace Application.Services;

public class WaitlistService(
    IWaitlistRepository repository,
    IShowtimeRepository showtimeRepository,
    ISeatFinder seatFinder,
    INotificationService notificationService,
    IUnitOfWork unitOfWork) : IWaitlistService
{
    private readonly IWaitlistRepository _repository = repository;
    private readonly IShowtimeRepository _showtimeRepository = showtimeRepository;
    private readonly ISeatFinder _seatFinder = seatFinder;
    private readonly INotificationService _notificationService = notificationService;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public Task NotifyNextAsync(int showtimeId) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            await _repository.LockAsync(showtimeId);
            if ((await _seatFinder.FindBestAsync(showtimeId, 1)).Count == 0) return GenericResponse<bool>.Ok(false);

            while (await _repository.GetFirstWaitingAsync(showtimeId) is { } entry)
            {
                if (!await _repository.TryMarkNotifiedAsync(entry.Id)) continue;

                var showtime = (await _showtimeRepository.GetByIdAsync(showtimeId))!;
                await _notificationService.SendAsync(entry.UserId, "Ҷой озод шуд",
                    $"«{showtime.MovieTitle}», {AppTime.ToLocal(showtime.StartsAt):dd.MM.yyyy HH:mm}. " +
                    "Зудтар брон кунед, ҷой барои шумо нигоҳ дошта намешавад");
                return GenericResponse<bool>.Ok(true);
            }
            return GenericResponse<bool>.Ok(false);
        });
}

using Application.Common;
using Application.Contracts;
using Application.Interfaces;

namespace Application.Services;

public class PriceService(IPriceRuleRepository repository) : IPriceService
{
    private readonly IPriceRuleRepository _repository = repository;

    public async Task<Dictionary<int, decimal>> GetPricesAsync(int showtimeId, List<int> seatIds)
    {
        var showtime = await _repository.GetShowtimeAsync(showtimeId);
        if (showtime is null) return new Dictionary<int, decimal>();

        var seats = await _repository.GetSeatsAsync(showtime.HallId, seatIds);
        var rules = await _repository.GetActiveAsync(showtime.Hall.CinemaId);
        var localStart = AppTime.ToLocal(showtime.StartsAt);

        return seats.ToDictionary(x => x.Id, x => PriceCalculator.Calculate(
            showtime.BasePrice, showtime.DiscountPercent, x.Type, localStart, rules));
    }
}

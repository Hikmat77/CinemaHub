using Application.Contracts;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

// «Ҷои ҳушманд»: рӯйхати холӣ → ин қадар ҷойи холӣ нест
public class SeatFinder(IBookingRepository repository) : ISeatFinder
{
    private readonly IBookingRepository _repository = repository;

    public async Task<List<int>> FindBestAsync(int showtimeId, int count)
    {
        var showtime = await _repository.GetShowtimeAsync(showtimeId);
        if (showtime is null || count < 1) return new();

        var taken = await _repository.GetTakenSeatsAsync(showtimeId);
        var free = (await _repository.GetHallSeatsAsync(showtime.HallId))
            .Where(x => !x.IsBroken && !taken.ContainsKey(x.Id)).ToList();
        if (free.Count < count) return new();

        var centerNumber = (showtime.Hall.SeatsPerRow + 1) / 2.0;
        var bestRow = showtime.Hall.RowsCount * 2 / 3.0; // қатори 1 назди экран

        // Холи камтар = ҷои беҳтар: дурӣ аз маркази қатор + дурӣ аз қатори беҳтарин
        double Score(List<Seat> group) =>
            Math.Abs(group.Average(x => x.Number) - centerNumber) + Math.Abs(group[0].Row - bestRow);

        // Дар ҳар қатор ҳамаи гурӯҳҳои count ҷои пайдарпай
        var together = free.GroupBy(x => x.Row)
            .SelectMany(row =>
            {
                var seats = row.OrderBy(x => x.Number).ToList();
                return Enumerable.Range(0, Math.Max(0, seats.Count - count + 1))
                    .Select(start => seats.GetRange(start, count))
                    .Where(group => group[^1].Number - group[0].Number == count - 1);
            })
            .MinBy(Score);

        // Паҳлуи ҳам набошад → беҳтарин ҷойҳои алоҳида
        var best = together ?? free.OrderBy(x => Score([x])).Take(count).ToList();
        return best.Select(x => x.Id).ToList();
    }
}

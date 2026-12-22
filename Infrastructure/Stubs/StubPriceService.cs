using Application.Contracts;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Stubs;

public class StubPriceService(AppDbContext context) : IPriceService
{
    private readonly AppDbContext _context = context;

    public async Task<Dictionary<int, decimal>> GetPricesAsync(int showtimeId, List<int> seatIds)
    {
        var showtime = await _context.Showtimes.AsNoTracking().FirstOrDefaultAsync(x => x.Id == showtimeId);
        return showtime is null
            ? new Dictionary<int, decimal>()
            : seatIds.Distinct().ToDictionary(x => x, _ => showtime.BasePrice);
    }
}

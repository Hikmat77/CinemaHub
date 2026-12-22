namespace Application.Contracts;

public interface IPriceService { Task<Dictionary<int, decimal>> GetPricesAsync(int showtimeId, List<int> seatIds); }

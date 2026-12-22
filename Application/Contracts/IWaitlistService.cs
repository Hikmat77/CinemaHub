namespace Application.Contracts;

public interface IWaitlistService { Task NotifyNextAsync(int showtimeId); }

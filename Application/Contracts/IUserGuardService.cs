namespace Application.Contracts;

public interface IUserGuardService
{
    Task<bool> CanBookAsync(int userId);
    Task AddViolationAsync(int userId, int bookingId);
}

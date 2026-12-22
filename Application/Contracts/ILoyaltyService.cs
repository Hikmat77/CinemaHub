using Application.Common;

namespace Application.Contracts;

public interface ILoyaltyService
{
    Task<GenericResponse<decimal>> SpendAsync(int userId, int bookingId, decimal amount);
    Task ReturnAsync(int bookingId);
    Task EarnAsync(int userId, int ticketId, decimal amount);
}

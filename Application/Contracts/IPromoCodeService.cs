using Application.Common;

namespace Application.Contracts;

public interface IPromoCodeService
{
    Task<GenericResponse<decimal>> ApplyAsync(string code, int userId, int bookingId, decimal total);
    Task ReleaseAsync(int bookingId);
}

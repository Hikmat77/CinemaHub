using Application.Common;

namespace Application.Contracts;

public interface IPaymentFlow
{
    Task<GenericResponse<int>> ChargeAsync(ChargeRequest request);
    Task<GenericResponse<int>> RefundAsync(int paymentId, decimal amount, string reason);
}

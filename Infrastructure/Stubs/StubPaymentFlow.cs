using Application.Common;
using Application.Contracts;

namespace Infrastructure.Stubs;

public class StubPaymentFlow : IPaymentFlow
{
    public Task<GenericResponse<int>> ChargeAsync(ChargeRequest request) =>
        Task.FromResult(GenericResponse<int>.Fail("Модули пардохт ҳанӯз тайёр нест", 501));

    public Task<GenericResponse<int>> RefundAsync(int paymentId, decimal amount, string reason) =>
        Task.FromResult(GenericResponse<int>.Fail("Модули пардохт ҳанӯз тайёр нест", 501));
}

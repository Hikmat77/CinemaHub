using Application.DTOs.Payment;

namespace Application.Interfaces;

public interface ITicketRepository
{
    Task<List<PaidTicketDto>> GetByPaymentAsync(int paymentId);
    Task<List<int>> CancelForPaymentAsync(int paymentId);
    Task<bool> HasUsedAsync(int paymentId);
}

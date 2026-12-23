using Application.DTOs.Payment;
using Domain.Entities;

namespace Application.Interfaces;

public interface IPaymentRepository
{
    Task<bool> AddAsync(Payment payment);
    Task<bool> TryRefundAsync(int paymentId, decimal amount);
    Task<int> AddRefundAsync(Refund refund);
    Task<decimal> LockRemainingAsync(int paymentId);

    Task<GetPaymentDto?> GetByIdAsync(int id);
    Task<List<GetPaymentDto>> GetMyAsync(int userId);
    Task<(List<GetPaymentDto> Items, int TotalCount)> GetPagedAsync(
        PaymentFilter filter, DateTime? fromUtc, DateTime? toUtc);

    Task<BookingToPayDto?> GetBookingAsync(int bookingId);
    Task<bool> HasActivePledgeAsync(int paymentId);
}

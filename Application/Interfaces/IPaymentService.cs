using Application.Common;
using Application.DTOs.Payment;

namespace Application.Interfaces;

public interface IPaymentService
{
    Task<GenericResponse<BookingPaymentDto>> PayBookingAsync(int bookingId, PayDto dto);
    Task<GenericResponse<List<GetPaymentDto>>> GetMyAsync();
    Task<PagedResponse<GetPaymentDto>> GetAllAsync(PaymentFilter filter);
    Task<GenericResponse<GetPaymentDto>> GetByIdAsync(int id);
    Task<GenericResponse<GetPaymentDto>> RefundAsync(int id, RefundPaymentDto dto);
}

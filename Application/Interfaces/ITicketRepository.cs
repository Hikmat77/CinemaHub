using Application.DTOs.Payment;
using Application.DTOs.Ticket;
using Domain.Entities;

namespace Application.Interfaces;

public interface ITicketRepository
{
    Task LockShowtimeAsync(int showtimeId);

    Task<BookingForTicketsDto?> GetBookingAsync(int bookingId);
    Task AddRangeAsync(List<Ticket> tickets);

    Task<List<GetTicketDto>> GetMyAsync(int userId);
    Task<GetTicketDto?> GetByIdAsync(int id);
    Task<GetTicketDto?> GetByCodeAsync(string code);
    Task<Ticket?> FindAsync(int id);

    Task<List<PaidTicketDto>> GetByPaymentAsync(int paymentId);

    Task<bool> TryUseAsync(int id, string code, int? checkedByUserId);
    Task<bool> TryCancelAsync(int id);
    Task<List<TicketRefundDto>> CancelForShowtimeAsync(int showtimeId);
    Task<List<int>> CancelForPaymentAsync(int paymentId);
    Task<bool> HasUsedAsync(int paymentId);
}

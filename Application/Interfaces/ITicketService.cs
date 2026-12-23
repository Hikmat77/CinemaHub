using Application.Common;
using Application.DTOs.Ticket;

namespace Application.Interfaces;

public interface ITicketService
{
    Task<GenericResponse<List<GetTicketDto>>> GetMyAsync();
    Task<GenericResponse<GetTicketDto>> GetByIdAsync(int id);
    Task<GenericResponse<GetTicketDto>> CheckAsync(CheckTicketDto dto);
    Task<GenericResponse<GetTicketDto>> ReturnAsync(int id);
}

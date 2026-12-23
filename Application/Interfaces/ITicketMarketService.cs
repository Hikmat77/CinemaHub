using Application.Common;
using Application.DTOs.Ticket;
using Application.DTOs.TicketMarket;

namespace Application.Interfaces;

public interface ITicketMarketService
{
    Task<GenericResponse<List<GetListingDto>>> GetOpenAsync(ListingFilter filter);
    Task<GenericResponse<List<GetListingDto>>> GetMyAsync();
    Task<GenericResponse<GetListingDto>> CreateAsync(CreateListingDto dto);
    Task<GenericResponse<GetTicketDto>> BuyAsync(int id, BuyTicketDto dto);
    Task<GenericResponse<bool>> CancelAsync(int id);

    Task<List<int>> GetExpiredIdsAsync();
    Task<GenericResponse<bool>> ExpireAsync(int id);
}

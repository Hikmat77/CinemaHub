using Application.Common;
using Application.DTOs.Room;

namespace Application.Interfaces;

public interface IRoomService
{
    Task<GenericResponse<GetRoomDetailsDto>> CreateAsync(CreateRoomDto dto);
    Task<GenericResponse<List<GetRoomDto>>> GetMyAsync();
    Task<GenericResponse<GetRoomDetailsDto>> GetByCodeAsync(string code);
    Task<GenericResponse<GetRoomDetailsDto>> JoinAsync(string code);
    Task<GenericResponse<bool>> LeaveAsync(string code);
    Task<GenericResponse<GetRoomDetailsDto>> AddOptionAsync(string code, AddRoomOptionDto dto);
    Task<GenericResponse<GetRoomDetailsDto>> RemoveOptionAsync(string code, int optionId);
    Task<GenericResponse<GetRoomDetailsDto>> VoteAsync(string code, VoteDto dto);
    Task<GenericResponse<GetRoomDetailsDto>> FinishVotingAsync(string code);
    Task<GenericResponse<GetRoomDetailsDto>> CloseAsync(string code);
}

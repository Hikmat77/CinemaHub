namespace Application.Contracts;

public interface ICurrentUser
{
    int? UserId { get; }
    int? CinemaId { get; }
    bool IsInRole(string role);
    bool CanManageCinema(int cinemaId);
}

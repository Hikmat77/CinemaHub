namespace Application.DTOs;

public record SaveCinemaDto(int CityId, string Name, string Address, string Phone, TimeOnly OpensAt, TimeOnly ClosesAt);
public record SetCinemaActiveDto(bool IsActive);
public record GetCinemaDto(int Id, int CityId, string CityName, string Name, string Address, string Phone,
    TimeOnly OpensAt, TimeOnly ClosesAt, bool IsActive);

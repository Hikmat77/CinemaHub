using Application.Common;
using Application.Contracts;
using Application.DTOs;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

public class CinemaService(ICinemaRepository repository, ICurrentUser currentUser) : ICinemaService
{
    private readonly ICinemaRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;

    public async Task<GenericResponse<List<GetCinemaDto>>> GetAllAsync(int? cityId)
    {
        var cinemas = await _repository.GetAllAsync(cityId);
        return GenericResponse<List<GetCinemaDto>>.Ok(cinemas.Select(ToDto).ToList());
    }

    public async Task<GenericResponse<GetCinemaDto>> GetByIdAsync(int id)
    {
        var cinema = await _repository.GetByIdAsync(id);
        return cinema is null
            ? GenericResponse<GetCinemaDto>.Fail("Кинотеатр ёфт нашуд", 404)
            : GenericResponse<GetCinemaDto>.Ok(ToDto(cinema));
    }

    public async Task<GenericResponse<GetCinemaDto>> CreateAsync(SaveCinemaDto dto)
    {
        if (!await _repository.CityExistsAsync(dto.CityId))
            return GenericResponse<GetCinemaDto>.Fail("Шаҳр ёфт нашуд", 404);

        var cinema = new Cinema();
        Fill(cinema, dto);
        await _repository.AddAsync(cinema);

        var created = await _repository.GetByIdAsync(cinema.Id);
        return GenericResponse<GetCinemaDto>.Ok(ToDto(created!), "Кинотеатр сохта шуд", 201);
    }

    public async Task<GenericResponse<GetCinemaDto>> UpdateAsync(int id, SaveCinemaDto dto)
    {
        var cinema = await _repository.GetByIdAsync(id);
        if (cinema is null) return GenericResponse<GetCinemaDto>.Fail("Кинотеатр ёфт нашуд", 404);
        if (!_currentUser.CanManageCinema(id))
            return GenericResponse<GetCinemaDto>.Fail("Ин филиали шумо нест", 403);
        if (!await _repository.CityExistsAsync(dto.CityId))
            return GenericResponse<GetCinemaDto>.Fail("Шаҳр ёфт нашуд", 404);

        Fill(cinema, dto);
        await _repository.SaveAsync();

        var updated = await _repository.GetByIdAsync(id);
        return GenericResponse<GetCinemaDto>.Ok(ToDto(updated!), "Кинотеатр иваз шуд");
    }

    public async Task<GenericResponse<GetCinemaDto>> SetActiveAsync(int id, SetCinemaActiveDto dto)
    {
        var cinema = await _repository.GetByIdAsync(id);
        if (cinema is null) return GenericResponse<GetCinemaDto>.Fail("Кинотеатр ёфт нашуд", 404);
        if (!_currentUser.CanManageCinema(id))
            return GenericResponse<GetCinemaDto>.Fail("Ин филиали шумо нест", 403);

        cinema.IsActive = dto.IsActive;
        await _repository.SaveAsync();
        return GenericResponse<GetCinemaDto>.Ok(ToDto(cinema), "Ҳолати кинотеатр иваз шуд");
    }

    private static void Fill(Cinema cinema, SaveCinemaDto dto)
    {
        cinema.CityId = dto.CityId;
        cinema.Name = dto.Name.Trim();
        cinema.Address = dto.Address.Trim();
        cinema.Phone = dto.Phone.Trim();
        cinema.OpensAt = dto.OpensAt;
        cinema.ClosesAt = dto.ClosesAt;
    }

    private static GetCinemaDto ToDto(Cinema x) => new(x.Id, x.CityId, x.City.Name, x.Name, x.Address, x.Phone,
        x.OpensAt, x.ClosesAt, x.IsActive);
}

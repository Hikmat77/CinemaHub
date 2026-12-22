using Application.Common;
using Application.DTOs.City;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

public class CityService(ICityRepository repository) : ICityService
{
    private readonly ICityRepository _repository = repository;

    public async Task<GenericResponse<List<GetCityDto>>> GetAllAsync()
    {
        var cities = await _repository.GetAllAsync();
        return GenericResponse<List<GetCityDto>>.Ok(cities.Select(ToDto).ToList());
    }

    public async Task<GenericResponse<GetCityDto>> GetByIdAsync(int id)
    {
        var city = await _repository.GetByIdAsync(id);
        return city is null
            ? GenericResponse<GetCityDto>.Fail("Шаҳр ёфт нашуд", 404)
            : GenericResponse<GetCityDto>.Ok(ToDto(city));
    }

    public async Task<GenericResponse<GetCityDto>> CreateAsync(SaveCityDto dto)
    {
        var name = dto.Name.Trim();
        if (await _repository.NameExistsAsync(name, 0))
            return GenericResponse<GetCityDto>.Fail("Чунин шаҳр аллакай ҳаст", 409);

        var city = new City { Name = name };
        await _repository.AddAsync(city);
        return GenericResponse<GetCityDto>.Ok(ToDto(city), "Шаҳр сохта шуд", 201);
    }

    public async Task<GenericResponse<GetCityDto>> UpdateAsync(int id, SaveCityDto dto)
    {
        var city = await _repository.GetByIdAsync(id);
        if (city is null) return GenericResponse<GetCityDto>.Fail("Шаҳр ёфт нашуд", 404);

        var name = dto.Name.Trim();
        if (await _repository.NameExistsAsync(name, id))
            return GenericResponse<GetCityDto>.Fail("Чунин шаҳр аллакай ҳаст", 409);

        city.Name = name;
        await _repository.SaveAsync();
        return GenericResponse<GetCityDto>.Ok(ToDto(city), "Шаҳр иваз шуд");
    }

    public async Task<GenericResponse<bool>> DeleteAsync(int id)
    {
        var city = await _repository.GetByIdAsync(id);
        if (city is null) return GenericResponse<bool>.Fail("Шаҳр ёфт нашуд", 404);
        if (await _repository.HasCinemasAsync(id))
            return GenericResponse<bool>.Fail("Шаҳр кинотеатр дорад, нест кардан намешавад", 409);

        await _repository.DeleteAsync(city);
        return GenericResponse<bool>.Ok(true, "Шаҳр нест шуд");
    }

    private static GetCityDto ToDto(City city) => new(city.Id, city.Name);
}

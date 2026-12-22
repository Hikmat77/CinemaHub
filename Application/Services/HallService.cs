using Application.Common;
using Application.Contracts;
using Application.DTOs.Hall;
using Application.DTOs.Seat;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class HallService(IHallRepository repository, ICurrentUser currentUser, IUnitOfWork unitOfWork) : IHallService
{
    private const string OtherCinema = "Ин филиали шумо нест";

    private readonly IHallRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public async Task<GenericResponse<List<GetHallDto>>> GetByCinemaAsync(int cinemaId)
    {
        if (!await _repository.CinemaExistsAsync(cinemaId))
            return GenericResponse<List<GetHallDto>>.Fail("Кинотеатр ёфт нашуд", 404);

        var halls = await _repository.GetByCinemaAsync(cinemaId);
        return GenericResponse<List<GetHallDto>>.Ok(halls.Select(ToDto).ToList());
    }

    public async Task<GenericResponse<GetHallDto>> GetByIdAsync(int id)
    {
        var hall = await _repository.GetByIdAsync(id);
        return hall is null
            ? GenericResponse<GetHallDto>.Fail("Зал ёфт нашуд", 404)
            : GenericResponse<GetHallDto>.Ok(ToDto(hall));
    }

    public async Task<GenericResponse<GetHallDto>> CreateAsync(CreateHallDto dto)
    {
        if (!await _repository.CinemaExistsAsync(dto.CinemaId))
            return GenericResponse<GetHallDto>.Fail("Кинотеатр ёфт нашуд", 404);
        if (!_currentUser.CanManageCinema(dto.CinemaId))
            return GenericResponse<GetHallDto>.Fail(OtherCinema, 403);

        var name = dto.Name.Trim();
        if (await _repository.NameExistsAsync(dto.CinemaId, name, 0))
            return GenericResponse<GetHallDto>.Fail("Дар ин кинотеатр чунин зал аллакай ҳаст", 409);

        var hall = new Hall
        {
            CinemaId = dto.CinemaId,
            Name = name,
            Type = dto.Type,
            RowsCount = dto.RowsCount,
            SeatsPerRow = dto.SeatsPerRow,
            Seats = CreateSeats(dto.RowsCount, dto.SeatsPerRow, dto.VipRows)
        };
        await _repository.AddAsync(hall);
        return GenericResponse<GetHallDto>.Ok(ToDto(hall), "Зал бо ҷойҳояш сохта шуд", 201);
    }

    public Task<GenericResponse<GetHallDto>> UpdateAsync(int id, UpdateHallDto dto) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var hall = await _repository.GetWithSeatsAsync(id);
            if (hall is null) return GenericResponse<GetHallDto>.Fail("Зал ёфт нашуд", 404);
            if (!_currentUser.CanManageCinema(hall.CinemaId))
                return GenericResponse<GetHallDto>.Fail(OtherCinema, 403);

            var name = dto.Name.Trim();
            if (await _repository.NameExistsAsync(hall.CinemaId, name, id))
                return GenericResponse<GetHallDto>.Fail("Дар ин кинотеатр чунин зал аллакай ҳаст", 409);

            if (dto.RowsCount != hall.RowsCount || dto.SeatsPerRow != hall.SeatsPerRow)
            {
                if (await _repository.IsUsedAsync(id))
                    return GenericResponse<GetHallDto>.Fail("Зал сеанс дорад, ҳаҷмаш иваз намешавад", 409);

                // Аввал ҷойҳои кӯҳна нест мешаванд, баъд навҳо: (HallId, Row, Number) уникалӣ аст
                await _repository.RemoveSeatsAsync(hall);
                hall.RowsCount = dto.RowsCount;
                hall.SeatsPerRow = dto.SeatsPerRow;
                hall.Seats.AddRange(CreateSeats(dto.RowsCount, dto.SeatsPerRow, dto.VipRows));
            }
            else if (dto.VipRows is not null)
                hall.Seats.ForEach(x => x.Type = GetSeatType(x.Row, dto.VipRows));

            hall.Name = name;
            hall.Type = dto.Type;
            hall.IsActive = dto.IsActive;
            await _repository.SaveAsync();
            return GenericResponse<GetHallDto>.Ok(ToDto(hall), "Зал иваз шуд");
        });

    public Task<GenericResponse<bool>> DeleteAsync(int id) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            var hall = await _repository.GetWithSeatsAsync(id);
            if (hall is null) return GenericResponse<bool>.Fail("Зал ёфт нашуд", 404);
            if (!_currentUser.CanManageCinema(hall.CinemaId)) return GenericResponse<bool>.Fail(OtherCinema, 403);
            if (await _repository.IsUsedAsync(id))
                return GenericResponse<bool>.Fail("Зал сеанс дорад, нест кардан намешавад", 409);

            await _repository.DeleteAsync(hall);
            return GenericResponse<bool>.Ok(true, "Зал нест шуд");
        });

    public async Task<GenericResponse<List<GetSeatDto>>> GetSeatsAsync(int hallId)
    {
        if (await _repository.GetByIdAsync(hallId) is null)
            return GenericResponse<List<GetSeatDto>>.Fail("Зал ёфт нашуд", 404);

        var seats = await _repository.GetSeatsAsync(hallId);
        return GenericResponse<List<GetSeatDto>>.Ok(seats.Select(ToDto).ToList());
    }

    public async Task<GenericResponse<GetSeatDto>> UpdateSeatAsync(int id, UpdateSeatDto dto)
    {
        var seat = await _repository.GetSeatAsync(id);
        if (seat is null) return GenericResponse<GetSeatDto>.Fail("Ҷой ёфт нашуд", 404);
        if (!_currentUser.CanManageCinema(seat.Hall.CinemaId))
            return GenericResponse<GetSeatDto>.Fail(OtherCinema, 403);

        seat.Type = dto.Type ?? seat.Type;
        seat.IsBroken = dto.IsBroken ?? seat.IsBroken;
        await _repository.SaveAsync();
        return GenericResponse<GetSeatDto>.Ok(ToDto(seat), "Ҷой иваз шуд");
    }

    private static List<Seat> CreateSeats(int rows, int seatsPerRow, List<int>? vipRows) =>
        Enumerable.Range(1, rows)
            .SelectMany(row => Enumerable.Range(1, seatsPerRow)
                .Select(number => new Seat { Row = row, Number = number, Type = GetSeatType(row, vipRows) }))
            .ToList();

    private static SeatType GetSeatType(int row, List<int>? vipRows) =>
        vipRows?.Contains(row) == true ? SeatType.Vip : SeatType.Standard;

    private static GetHallDto ToDto(Hall hall) =>
        new(hall.Id, hall.CinemaId, hall.Name, hall.Type, hall.RowsCount, hall.SeatsPerRow, hall.IsActive);

    private static GetSeatDto ToDto(Seat seat) =>
        new(seat.Id, seat.HallId, seat.Row, seat.Number, seat.Type, seat.IsBroken);
}

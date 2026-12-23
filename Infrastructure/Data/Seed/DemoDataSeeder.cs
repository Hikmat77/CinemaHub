using System.Text.Json;
using System.Text.Json.Serialization;
using Application.Common;
using Application.Contracts;
using Application.Services;
using Domain.Constants;
using Domain.Entities;
using Domain.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Data.Seed;

public class DemoDataSeeder(
    AppDbContext context,
    UserManager<AppUser> userManager,
    ICacheService cache,
    IConfiguration configuration,
    ILogger<DemoDataSeeder> logger)
{
    private const int ShowtimeDays = 3;
    private const int StartStepMinutes = 15;

    private static readonly DemoHall[] DemoHalls =
    [
        new("Зали 1", HallType.Standard, 8, 12, [7, 8]),
        new("Зали 2", HallType.ThreeD, 6, 10, [6])
    ];

    private static readonly DemoUser[] DemoUsers =
    [
        new("admin@demo.cinemahub.tj", "Админи намоишӣ", Roles.Admin),
        new("manager@demo.cinemahub.tj", "Менеҷери намоишӣ", Roles.Manager),
        new("cashier@demo.cinemahub.tj", "Кассири намоишӣ", Roles.Cashier),
        new("controller@demo.cinemahub.tj", "Назоратчии намоишӣ", Roles.Controller),
        new("customer1@demo.cinemahub.tj", "Муштарии намоишӣ 1", Roles.Customer),
        new("customer2@demo.cinemahub.tj", "Муштарии намоишӣ 2", Roles.Customer),
        new("customer3@demo.cinemahub.tj", "Муштарии намоишӣ 3", Roles.Customer),
        new("customer4@demo.cinemahub.tj", "Муштарии намоишӣ 4", Roles.Customer)
    ];

    private readonly AppDbContext _context = context;
    private readonly UserManager<AppUser> _userManager = userManager;
    private readonly ICacheService _cache = cache;
    private readonly IConfiguration _configuration = configuration;
    private readonly ILogger<DemoDataSeeder> _logger = logger;

    public async Task SeedAsync()
    {
        if (!_configuration.GetValue<bool>("Seed:DemoData")) return;

        var data = await LoadAsync();
        await using var transaction = await _context.Database.BeginTransactionAsync();

        var cities = await SeedCitiesAsync(data.Cities);
        var cinemas = await SeedCinemasAsync(data.Cinemas, cities);
        var genres = await SeedGenresAsync(data.Genres);
        await SeedMoviesAsync(data.Movies, genres);
        await SeedHallsAsync(cinemas);
        await SeedShowtimesAsync(cinemas);
        await SeedUsersAsync(cinemas[0]);

        await transaction.CommitAsync();
        await _cache.RemoveAsync(CacheKeys.Genres);
        _logger.LogInformation("Маълумоти намоишӣ тайёр аст");
    }

    private static async Task<DemoData> LoadAsync()
    {
        await using var stream = typeof(DemoDataSeeder).Assembly.GetManifestResourceStream("demo-data.json")!;
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)
        {
            Converters = { new JsonStringEnumConverter() }
        };
        return (await JsonSerializer.DeserializeAsync<DemoData>(stream, options))!;
    }

    private async Task<List<City>> SeedCitiesAsync(List<string> names)
    {
        var cities = await _context.Cities.Where(x => names.Contains(x.Name)).ToListAsync();
        var added = names.Where(name => cities.All(x => x.Name != name))
            .Select(name => new City { Name = name })
            .ToList();

        _context.Cities.AddRange(added);
        await _context.SaveChangesAsync();
        return cities.Concat(added).ToList();
    }

    private async Task<List<Cinema>> SeedCinemasAsync(List<DemoCinema> items, List<City> cities)
    {
        var result = new List<Cinema>();
        foreach (var item in items)
        {
            var cityId = cities.First(x => x.Name == item.City).Id;
            var cinema = await _context.Cinemas.FirstOrDefaultAsync(x => x.CityId == cityId && x.Name == item.Name);
            if (cinema is null)
            {
                cinema = new Cinema
                {
                    CityId = cityId,
                    Name = item.Name,
                    Address = item.Address,
                    Phone = item.Phone,
                    OpensAt = item.OpensAt,
                    ClosesAt = item.ClosesAt
                };
                _context.Cinemas.Add(cinema);
            }

            result.Add(cinema);
        }

        await _context.SaveChangesAsync();
        return result;
    }

    private async Task<List<Genre>> SeedGenresAsync(List<string> names)
    {
        var genres = await _context.Genres.Where(x => names.Contains(x.Name)).ToListAsync();
        var added = names.Where(name => genres.All(x => x.Name != name))
            .Select(name => new Genre { Name = name })
            .ToList();

        _context.Genres.AddRange(added);
        await _context.SaveChangesAsync();
        return genres.Concat(added).ToList();
    }

    private async Task SeedMoviesAsync(List<DemoMovie> items, List<Genre> genres)
    {
        var titles = items.Select(x => x.Title).ToList();
        var existing = await _context.Movies.Where(x => titles.Contains(x.Title)).Select(x => x.Title).ToListAsync();

        _context.Movies.AddRange(items.Where(x => !existing.Contains(x.Title)).Select(x => new Movie
        {
            Title = x.Title,
            Director = x.Director,
            Language = x.Language,
            DurationMinutes = x.DurationMinutes,
            AgeLimit = x.AgeLimit,
            ReleaseDate = x.ReleaseDate,
            Status = x.Status,
            MovieGenres = x.Genres
                .Select(name => new MovieGenre { GenreId = genres.First(g => g.Name == name).Id })
                .ToList()
        }));
        await _context.SaveChangesAsync();
    }

    private async Task SeedHallsAsync(List<Cinema> cinemas)
    {
        foreach (var cinema in cinemas)
        {
            if (await _context.Halls.AnyAsync(x => x.CinemaId == cinema.Id)) continue;

            _context.Halls.AddRange(DemoHalls.Select(x => new Hall
            {
                CinemaId = cinema.Id,
                Name = x.Name,
                Type = x.Type,
                RowsCount = x.RowsCount,
                SeatsPerRow = x.SeatsPerRow,
                Seats = CreateSeats(x)
            }));
        }

        await _context.SaveChangesAsync();
    }

    private static List<Seat> CreateSeats(DemoHall hall) =>
        Enumerable.Range(1, hall.RowsCount)
            .SelectMany(row => Enumerable.Range(1, hall.SeatsPerRow).Select(number => new Seat
            {
                Row = row,
                Number = number,
                Type = hall.VipRows.Contains(row) ? SeatType.Vip : SeatType.Standard
            }))
            .ToList();

    private async Task SeedShowtimesAsync(List<Cinema> cinemas)
    {
        var movies = await _context.Movies.Where(x => x.Status == MovieStatus.NowShowing)
            .OrderBy(x => x.Id)
            .ToListAsync();
        if (movies.Count == 0) return;

        var cinemaIds = cinemas.Select(x => x.Id).ToList();
        var halls = await _context.Halls.Include(x => x.Cinema)
            .Where(x => cinemaIds.Contains(x.CinemaId) && x.IsActive && x.Cinema.IsActive)
            .OrderBy(x => x.Id)
            .ToListAsync();

        var today = AppTime.ToLocal(DateTime.UtcNow).Date;
        var movieIndex = 0;
        foreach (var day in Enumerable.Range(1, ShowtimeDays).Select(x => today.AddDays(x)))
        foreach (var hall in halls)
        {
            var opens = day + hall.Cinema.OpensAt.ToTimeSpan();
            var from = AppTime.ToUtc(opens);
            var to = from.AddDays(1);
            if (await _context.Showtimes.AnyAsync(x => x.HallId == hall.Id && x.StartsAt >= from && x.StartsAt < to))
                continue;

            var workingTime = hall.Cinema.ClosesAt - hall.Cinema.OpensAt;
            var closes = opens + (workingTime == TimeSpan.Zero ? TimeSpan.FromDays(1) : workingTime);
            var localStart = opens;
            while (true)
            {
                var movie = movies[movieIndex++ % movies.Count];
                var startsAt = AppTime.ToUtc(localStart);
                var endsAt = ShowtimeRules.GetEndsAt(startsAt, movie.DurationMinutes);
                var localEnd = AppTime.ToLocal(endsAt);
                if (localEnd > closes || !ShowtimeRules.FitsWorkingHours(
                        localStart, localEnd, hall.Cinema.OpensAt, hall.Cinema.ClosesAt))
                    break;

                var isBusy = await _context.Showtimes.AnyAsync(x => x.HallId == hall.Id &&
                    x.Status == ShowtimeStatus.Scheduled && x.StartsAt < endsAt && x.EndsAt > startsAt);
                if (!isBusy)
                    _context.Showtimes.Add(new Showtime
                    {
                        MovieId = movie.Id,
                        HallId = hall.Id,
                        StartsAt = startsAt,
                        EndsAt = endsAt,
                        BasePrice = hall.Type == HallType.Standard ? 30 : 40
                    });

                localStart = RoundUp(localEnd);
            }
        }

        await _context.SaveChangesAsync();
    }

    private static DateTime RoundUp(DateTime time) =>
        time.Date.AddMinutes(Math.Ceiling(time.TimeOfDay.TotalMinutes / StartStepMinutes) * StartStepMinutes);

    private async Task SeedUsersAsync(Cinema cinema)
    {
        var password = _configuration["Seed:DemoPassword"];
        if (string.IsNullOrWhiteSpace(password))
        {
            _logger.LogWarning("Seed:DemoPassword нест, корбарони намоишӣ сохта нашуданд");
            return;
        }

        foreach (var item in DemoUsers)
        {
            if (await _userManager.FindByEmailAsync(item.Email) is not null) continue;

            var user = new AppUser
            {
                UserName = item.Email,
                Email = item.Email,
                EmailConfirmed = true,
                FullName = item.FullName
            };
            var result = await _userManager.CreateAsync(user, password);
            if (!result.Succeeded)
            {
                _logger.LogError("{Email} сохта нашуд: {Errors}",
                    item.Email, string.Join(", ", result.Errors.Select(x => x.Code)));
                continue;
            }

            var roleResult = await _userManager.AddToRoleAsync(user, item.Role);
            if (!roleResult.Succeeded) throw new InvalidOperationException($"Нақш ба {item.Email} дода нашуд");

            if (item.Role == Roles.Customer) continue;

            _context.Employees.Add(new Employee
            {
                UserId = user.Id,
                CinemaId = cinema.Id,
                Position = item.Role,
                HiredAt = DateOnly.FromDateTime(AppTime.ToLocal(DateTime.UtcNow))
            });
            await _context.SaveChangesAsync();
        }
    }

    private record DemoData(
        List<string> Cities, List<DemoCinema> Cinemas, List<string> Genres, List<DemoMovie> Movies);

    private record DemoCinema(
        string City, string Name, string Address, string Phone, TimeOnly OpensAt, TimeOnly ClosesAt);

    private record DemoMovie(
        string Title, string Director, string Language, int DurationMinutes, int AgeLimit, DateOnly ReleaseDate,
        MovieStatus Status, List<string> Genres);

    private record DemoHall(string Name, HallType Type, int RowsCount, int SeatsPerRow, int[] VipRows);

    private record DemoUser(string Email, string FullName, string Role);
}

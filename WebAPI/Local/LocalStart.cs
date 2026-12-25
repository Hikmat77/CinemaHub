using System.Diagnostics;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace WebAPI.Local;

public static class LocalStart
{
    private const int FirstPort = 5057;

    public static async Task<LocalPostgres?> StartLocalDatabaseAsync(this WebApplicationBuilder builder)
    {
        var configuration = builder.Configuration;
        if (!builder.Environment.IsDevelopment() || EF.IsDesignTime || await IsConfiguredAsync(configuration))
            return null;

        var system = OperatingSystem.IsWindows() ? "windows" : "linux";
        var archive = Path.Combine(builder.Environment.ContentRootPath, "Local", $"{system}-x64.zip");
        if (!File.Exists(archive)) return null;

        Console.WriteLine("CinemaHub starts its own PostgreSQL...");
        var postgres = new LocalPostgres(archive, GetHome());
        var settings = postgres.Start();
        configuration.AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["ConnectionStrings:Default"] = settings.GetConnectionString(),
            ["Jwt:Key"] = settings.JwtKey
        });
        builder.WebHost.UseUrls($"http://localhost:{LocalPostgres.GetFreePort(FirstPort)}");
        return postgres;
    }

    public static void UseLocalDatabase(this WebApplication app, LocalPostgres postgres)
    {
        app.Lifetime.ApplicationStarted.Register(() => ShowSite(app));
        app.Lifetime.ApplicationStopped.Register(postgres.Stop);
    }

    private static async Task<bool> IsConfiguredAsync(IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("Default");
        if (string.IsNullOrWhiteSpace(connectionString) ||
            Encoding.UTF8.GetByteCount(configuration["Jwt:Key"] ?? "") < 32)
            return false;

        try
        {
            await using var connection = new NpgsqlConnection(connectionString);
            await connection.OpenAsync();
            return true;
        }
        catch (PostgresException exception) when (exception.SqlState == PostgresErrorCodes.InvalidCatalogName)
        {
            return true;
        }
        catch (Exception exception) when (exception is NpgsqlException or ArgumentException or TimeoutException)
        {
            Console.WriteLine($"The configured database is not available: {exception.Message}");
            return false;
        }
    }

    private static string GetHome() => OperatingSystem.IsWindows()
        ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData), "CinemaHub")
        : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), ".cinemahub");

    private static void ShowSite(WebApplication app)
    {
        var url = app.Urls.First();
        Console.WriteLine();
        Console.WriteLine("CinemaHub is ready");
        Console.WriteLine($"Site:      {url}");
        Console.WriteLine($"Swagger:   {url}/swagger");
        Console.WriteLine("Customer:  customer1@demo.cinemahub.tj");
        Console.WriteLine("Admin:     admin@demo.cinemahub.tj");
        Console.WriteLine($"Password:  {app.Configuration["Seed:DemoPassword"]}");
        Console.WriteLine("Stop:      Ctrl + C");
        Console.WriteLine();

        if (!OperatingSystem.IsWindows() || Debugger.IsAttached) return;
        Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
    }
}

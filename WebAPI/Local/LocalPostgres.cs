using System.Diagnostics;
using System.IO.Compression;
using System.Net.NetworkInformation;
using System.Security.Cryptography;
using System.Text.Json;

namespace WebAPI.Local;

public class LocalPostgres
{
    private const string Version = "18.7";
    private const int FirstPort = 5455;

    private readonly string _archive;
    private readonly string _files;
    private readonly string _data;
    private readonly string _settings;
    private readonly string _log;
    private bool _started;

    public LocalPostgres(string archive, string home)
    {
        _archive = archive;
        _files = Path.Combine(home, $"pgsql-{Version}");
        _data = Path.Combine(home, "data");
        _settings = Path.Combine(home, "settings.json");
        _log = Path.Combine(home, "database.log");
        Directory.CreateDirectory(home);
    }

    public LocalSettings Start()
    {
        Extract();
        var settings = Create();

        if (Run("pg_ctl", ["status", "-D", _data]) != 0)
        {
            var port = GetFreePort(FirstPort);
            var options = $"-p {port} -c listen_addresses=127.0.0.1";
            if (Run("pg_ctl", ["start", "-D", _data, "-l", _log, "-w", "-s", "-o", options]) != 0)
                throw new InvalidOperationException($"PostgreSQL did not start. Log: {_log}");
            _started = true;
        }

        return settings with { Port = int.Parse(File.ReadLines(Path.Combine(_data, "postmaster.pid")).ElementAt(3)) };
    }

    public void Stop()
    {
        if (_started) Run("pg_ctl", ["stop", "-D", _data, "-m", "fast", "-s"]);
    }

    public static int GetFreePort(int port)
    {
        var busy = IPGlobalProperties.GetIPGlobalProperties().GetActiveTcpListeners().Select(x => x.Port).ToHashSet();
        while (busy.Contains(port)) port++;
        return port;
    }

    private void Extract()
    {
        var ready = Path.Combine(_files, "ready");
        if (File.Exists(ready)) return;

        Console.WriteLine("First start: unpacking PostgreSQL...");
        ZipFile.ExtractToDirectory(_archive, _files, true);
        File.WriteAllText(ready, Version);
    }

    private LocalSettings Create()
    {
        if (File.Exists(_settings))
            return JsonSerializer.Deserialize<LocalSettings>(File.ReadAllText(_settings))!;

        Console.WriteLine("First start: creating the database...");
        if (Directory.Exists(_data)) Directory.Delete(_data, true);

        var settings = new LocalSettings(RandomNumberGenerator.GetHexString(32), RandomNumberGenerator.GetHexString(64));
        var passwordFile = $"{_settings}.tmp";
        File.WriteAllText(passwordFile, settings.Password);
        var exitCode = Run("initdb",
        [
            "-D", _data, "-U", LocalSettings.UserName, "-A", "scram-sha-256", $"--pwfile={passwordFile}",
            "-E", "UTF8", "--locale=C", "--locale-provider=builtin", "--builtin-locale=C.UTF-8"
        ]);
        File.Delete(passwordFile);
        if (exitCode != 0) throw new InvalidOperationException($"PostgreSQL database was not created in {_data}");

        File.WriteAllText(_settings, JsonSerializer.Serialize(settings));
        return settings;
    }

    private int Run(string program, string[] arguments)
    {
        var fileName = Path.Combine(_files, "bin", OperatingSystem.IsWindows() ? $"{program}.exe" : program);
        var info = new ProcessStartInfo(fileName, arguments)
        {
            CreateNoWindow = true,
            WorkingDirectory = _files
        };

        using var process = Process.Start(info)!;
        process.WaitForExit();
        return process.ExitCode;
    }
}

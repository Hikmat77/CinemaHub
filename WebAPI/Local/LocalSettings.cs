namespace WebAPI.Local;

public record LocalSettings(string Password, string JwtKey, int Port = 0)
{
    public const string UserName = "cinemahub";

    public string GetConnectionString() =>
        $"Host=127.0.0.1;Port={Port};Database=cinemahub;Username={UserName};Password={Password}";
}

namespace Application.Common;

public static class CacheKeys
{
    public const string Genres = "genres:all";
    public static string Movie(int id) => $"movies:{id}";
}

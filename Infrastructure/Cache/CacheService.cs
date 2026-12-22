using System.Text.Json;
using Application.Contracts;
using Microsoft.Extensions.Caching.Distributed;

namespace Infrastructure.Cache;

public class CacheService(IDistributedCache cache) : ICacheService
{
    private readonly IDistributedCache _cache = cache;

    public async Task<T?> GetAsync<T>(string key)
    {
        var json = await _cache.GetStringAsync(key);
        return json is null ? default : JsonSerializer.Deserialize<T>(json);
    }

    public Task SetAsync<T>(string key, T value, TimeSpan lifetime) =>
        _cache.SetStringAsync(key, JsonSerializer.Serialize(value),
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = lifetime });

    public Task RemoveAsync(string key) => _cache.RemoveAsync(key);
}

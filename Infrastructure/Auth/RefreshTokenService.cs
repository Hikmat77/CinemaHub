using System.Security.Cryptography;
using System.Text;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Infrastructure.Auth;

public class RefreshTokenService(AppDbContext context, IOptions<JwtSettings> options)
{
    private readonly AppDbContext _context = context;
    private readonly JwtSettings _settings = options.Value;

    public async Task<string> CreateAsync(int userId)
    {
        var token = RandomNumberGenerator.GetHexString(64);
        _context.RefreshTokens.Add(new RefreshToken
        {
            UserId = userId,
            TokenHash = Hash(token),
            ExpiresAt = DateTime.UtcNow.AddDays(_settings.RefreshTokenDays)
        });
        await _context.SaveChangesAsync();
        return token;
    }

    public async Task<AppUser?> LockOwnerAsync(string token)
    {
        var hash = Hash(token);
        var userId = await _context.RefreshTokens
            .Where(x => x.TokenHash == hash)
            .Select(x => x.UserId)
            .FirstOrDefaultAsync();

        return await _context.Users
            .FromSql($"SELECT * FROM \"AspNetUsers\" WHERE \"Id\" = {userId} FOR UPDATE")
            .AsNoTracking()
            .FirstOrDefaultAsync();
    }

    public async Task<bool> RevokeAsync(string token)
    {
        var hash = Hash(token);
        var now = DateTime.UtcNow;
        var changed = await _context.RefreshTokens
            .Where(x => x.TokenHash == hash && x.RevokedAt == null && x.ExpiresAt > now)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.RevokedAt, now));
        return changed == 1;
    }

    public Task RevokeAllAsync(int userId)
    {
        var now = DateTime.UtcNow;
        return _context.RefreshTokens
            .Where(x => x.UserId == userId && x.RevokedAt == null)
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.RevokedAt, now));
    }

    private static string Hash(string token) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
}

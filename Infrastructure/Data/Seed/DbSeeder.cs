using Domain.Constants;
using Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Data.Seed;

public class DbSeeder(
    RoleManager<IdentityRole<int>> roleManager,
    UserManager<AppUser> userManager,
    IConfiguration configuration,
    ILogger<DbSeeder> logger)
{
    private readonly RoleManager<IdentityRole<int>> _roleManager = roleManager;
    private readonly UserManager<AppUser> _userManager = userManager;
    private readonly IConfiguration _configuration = configuration;
    private readonly ILogger<DbSeeder> _logger = logger;

    public async Task SeedAsync()
    {
        foreach (var role in Roles.All)
            if (!await _roleManager.RoleExistsAsync(role))
                await _roleManager.CreateAsync(new IdentityRole<int>(role));

        await SeedSuperAdminAsync();
    }

    private async Task SeedSuperAdminAsync()
    {
        const string userName = "superadmin";
        var user = await _userManager.FindByNameAsync(userName);

        if (user is null)
        {
            var password = _configuration["Seed:AdminPassword"];
            if (string.IsNullOrWhiteSpace(password))
            {
                _logger.LogWarning("Seed:AdminPassword нест, superadmin сохта нашуд");
                return;
            }

            user = new AppUser
            {
                UserName = userName,
                Email = _configuration["Seed:AdminEmail"],
                EmailConfirmed = true,
                FullName = "Super Admin"
            };

            var result = await _userManager.CreateAsync(user, password);
            if (!result.Succeeded)
            {
                _logger.LogError("superadmin сохта нашуд: {Errors}",
                    string.Join(", ", result.Errors.Select(x => x.Code)));
                return;
            }
        }

        if (!await _userManager.IsInRoleAsync(user, Roles.SuperAdmin))
            await _userManager.AddToRoleAsync(user, Roles.SuperAdmin);
    }
}

using Microsoft.AspNetCore.Identity;

namespace Domain.Entities;

public class AppUser : IdentityUser<int>
{
    public string FullName { get; set; } = string.Empty;
    public DateOnly? BirthDate { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime? BookingBlockedUntil { get; set; }
    public DateTime CreatedAt { get; set; }
}

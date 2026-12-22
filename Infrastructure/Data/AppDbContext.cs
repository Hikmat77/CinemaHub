using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;
using Application.Contracts;
using Domain.Common;
using Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;

namespace Infrastructure.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options, ICurrentUser currentUser)
    : IdentityDbContext<AppUser, IdentityRole<int>, int>(options)
{
    private readonly ICurrentUser _currentUser = currentUser;

    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<Shift> Shifts => Set<Shift>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<BookingViolation> BookingViolations => Set<BookingViolation>();
    public DbSet<EmailMessage> EmailMessages => Set<EmailMessage>();
    public DbSet<City> Cities => Set<City>();
    public DbSet<Cinema> Cinemas => Set<Cinema>();
    public DbSet<Genre> Genres => Set<Genre>();
    public DbSet<Movie> Movies => Set<Movie>();
    public DbSet<MovieGenre> MovieGenres => Set<MovieGenre>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<Showtime> Showtimes => Set<Showtime>();
    public DbSet<PriceRule> PriceRules => Set<PriceRule>();
    public DbSet<PromoCode> PromoCodes => Set<PromoCode>();
    public DbSet<PromoCodeUsage> PromoCodeUsages => Set<PromoCodeUsage>();
    public DbSet<WaitlistEntry> WaitlistEntries => Set<WaitlistEntry>();
    public DbSet<LoyaltyAccount> LoyaltyAccounts => Set<LoyaltyAccount>();
    public DbSet<BonusTransaction> BonusTransactions => Set<BonusTransaction>();
    public DbSet<ScreeningRequest> ScreeningRequests => Set<ScreeningRequest>();
    public DbSet<ScreeningPledge> ScreeningPledges => Set<ScreeningPledge>();
    public DbSet<Hall> Halls => Set<Hall>();
    public DbSet<Seat> Seats => Set<Seat>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<BookingSeat> BookingSeats => Set<BookingSeat>();
    public DbSet<Room> Rooms => Set<Room>();
    public DbSet<RoomMember> RoomMembers => Set<RoomMember>();
    public DbSet<RoomOption> RoomOptions => Set<RoomOption>();
    public DbSet<RoomVote> RoomVotes => Set<RoomVote>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Refund> Refunds => Set<Refund>();
    public DbSet<Ticket> Tickets => Set<Ticket>();
    public DbSet<TicketListing> TicketListings => Set<TicketListing>();
    public DbSet<TicketTransfer> TicketTransfers => Set<TicketTransfer>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<FoodOrder> FoodOrders => Set<FoodOrder>();
    public DbSet<FoodOrderItem> FoodOrderItems => Set<FoodOrderItem>();

    private static readonly HashSet<Type> AuditedTypes =
        [typeof(Showtime), typeof(PriceRule), typeof(Movie), typeof(Product), typeof(Employee)];

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        Converters = { new JsonStringEnumConverter() }
    };

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<decimal>().HavePrecision(18, 2);
        configurationBuilder.Properties<Enum>().HaveConversion<string>().HaveMaxLength(50);
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }

    public override async Task<int> SaveChangesAsync(
        bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        SetTimestamps();
        var audits = CollectAudits();
        if (audits.Count == 0) return await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);

        await using var transaction = Database.CurrentTransaction is null
            ? await Database.BeginTransactionAsync(cancellationToken)
            : null;

        var count = await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);

        foreach (var (entity, log) in audits)
        {
            log.EntityId = entity.Id;
            AuditLogs.Add(log);
        }
        SetTimestamps();
        await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);

        if (transaction is not null) await transaction.CommitAsync(cancellationToken);
        return count;
    }

    private void SetTimestamps()
    {
        var now = DateTime.UtcNow;

        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Added) entry.Entity.CreatedAt = now;
            if (entry.State == EntityState.Modified) entry.Entity.UpdatedAt = now;
        }

        foreach (var entry in ChangeTracker.Entries<AppUser>())
            if (entry.State == EntityState.Added) entry.Entity.CreatedAt = now;
    }

    private List<(BaseEntity Entity, AuditLog Log)> CollectAudits() =>
        ChangeTracker.Entries<BaseEntity>()
            .Where(x => AuditedTypes.Contains(x.Entity.GetType()))
            .Where(x => x.State is EntityState.Added or EntityState.Modified or EntityState.Deleted)
            .Select(x => (x.Entity, CreateLog(x)))
            .ToList();

    private AuditLog CreateLog(EntityEntry entry)
    {
        var properties = entry.Properties
            .Where(x => !x.Metadata.IsPrimaryKey())
            .Where(x => entry.State != EntityState.Modified || x.IsModified)
            .ToList();

        return new AuditLog
        {
            UserId = _currentUser.UserId,
            Action = entry.State switch
            {
                EntityState.Added => "Create",
                EntityState.Deleted => "Delete",
                _ => "Update"
            },
            EntityName = entry.Metadata.ClrType.Name,
            OldValues = entry.State == EntityState.Added
                ? null
                : JsonSerializer.Serialize(properties.ToDictionary(x => x.Metadata.Name, x => x.OriginalValue), JsonOptions),
            NewValues = entry.State == EntityState.Deleted
                ? null
                : JsonSerializer.Serialize(properties.ToDictionary(x => x.Metadata.Name, x => x.CurrentValue), JsonOptions)
        };
    }
}

using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class WaitlistEntryConfiguration : IEntityTypeConfiguration<WaitlistEntry>
{
    public void Configure(EntityTypeBuilder<WaitlistEntry> builder)
    {
        builder.HasOne(x => x.Showtime).WithMany()
               .HasForeignKey(x => x.ShowtimeId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.User).WithMany()
               .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.ShowtimeId, x.UserId }).IsUnique();
    }
}

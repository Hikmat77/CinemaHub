using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class PromoCodeUsageConfiguration : IEntityTypeConfiguration<PromoCodeUsage>
{
    public void Configure(EntityTypeBuilder<PromoCodeUsage> builder)
    {
        builder.HasOne(x => x.PromoCode).WithMany()
               .HasForeignKey(x => x.PromoCodeId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.User).WithMany()
               .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Booking).WithMany()
               .HasForeignKey(x => x.BookingId).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.PromoCodeId, x.UserId }).IsUnique();
    }
}

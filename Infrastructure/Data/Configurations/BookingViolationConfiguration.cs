using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class BookingViolationConfiguration : IEntityTypeConfiguration<BookingViolation>
{
    public void Configure(EntityTypeBuilder<BookingViolation> builder)
    {
        builder.HasOne(x => x.User).WithMany()
               .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Booking).WithMany()
               .HasForeignKey(x => x.BookingId).OnDelete(DeleteBehavior.Restrict);
    }
}

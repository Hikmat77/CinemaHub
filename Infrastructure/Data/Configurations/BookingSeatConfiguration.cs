using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class BookingSeatConfiguration : IEntityTypeConfiguration<BookingSeat>
{
    public void Configure(EntityTypeBuilder<BookingSeat> builder)
    {
        builder.HasOne(x => x.Booking).WithMany(x => x.Seats)
               .HasForeignKey(x => x.BookingId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Showtime).WithMany()
               .HasForeignKey(x => x.ShowtimeId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Seat).WithMany()
               .HasForeignKey(x => x.SeatId).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.ShowtimeId, x.SeatId }).IsUnique()
               .HasFilter("\"IsActive\" = true");
    }
}

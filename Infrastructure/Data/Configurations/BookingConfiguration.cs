using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class BookingConfiguration : IEntityTypeConfiguration<Booking>
{
    public void Configure(EntityTypeBuilder<Booking> builder)
    {
        builder.HasOne(x => x.Showtime).WithMany()
               .HasForeignKey(x => x.ShowtimeId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.User).WithMany()
               .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.CashierUser).WithMany()
               .HasForeignKey(x => x.CashierUserId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Room).WithMany()
               .HasForeignKey(x => x.RoomId).OnDelete(DeleteBehavior.Restrict);
    }
}

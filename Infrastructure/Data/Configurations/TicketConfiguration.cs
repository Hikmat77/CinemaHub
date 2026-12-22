using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class TicketConfiguration : IEntityTypeConfiguration<Ticket>
{
    public void Configure(EntityTypeBuilder<Ticket> builder)
    {
        builder.Property(x => x.Code).HasMaxLength(20);

        builder.HasOne(x => x.BookingSeat).WithOne()
               .HasForeignKey<Ticket>(x => x.BookingSeatId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Showtime).WithMany()
               .HasForeignKey(x => x.ShowtimeId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.User).WithMany()
               .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Payment).WithMany()
               .HasForeignKey(x => x.PaymentId).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => x.Code).IsUnique();
        builder.HasIndex(x => x.BookingSeatId).IsUnique();
    }
}

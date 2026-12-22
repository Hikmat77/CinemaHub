using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class SeatConfiguration : IEntityTypeConfiguration<Seat>
{
    public void Configure(EntityTypeBuilder<Seat> builder)
    {
        builder.HasOne(x => x.Hall).WithMany(x => x.Seats)
               .HasForeignKey(x => x.HallId).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.HallId, x.Row, x.Number }).IsUnique();
    }
}

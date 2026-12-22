using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class RoomOptionConfiguration : IEntityTypeConfiguration<RoomOption>
{
    public void Configure(EntityTypeBuilder<RoomOption> builder)
    {
        builder.HasOne(x => x.Room).WithMany(x => x.Options)
               .HasForeignKey(x => x.RoomId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(x => x.Showtime).WithMany()
               .HasForeignKey(x => x.ShowtimeId).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.RoomId, x.ShowtimeId }).IsUnique();
    }
}

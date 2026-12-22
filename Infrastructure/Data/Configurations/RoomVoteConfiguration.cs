using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class RoomVoteConfiguration : IEntityTypeConfiguration<RoomVote>
{
    public void Configure(EntityTypeBuilder<RoomVote> builder)
    {
        builder.HasOne(x => x.Room).WithMany()
               .HasForeignKey(x => x.RoomId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(x => x.RoomOption).WithMany()
               .HasForeignKey(x => x.RoomOptionId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(x => x.User).WithMany()
               .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.RoomId, x.UserId }).IsUnique();
    }
}

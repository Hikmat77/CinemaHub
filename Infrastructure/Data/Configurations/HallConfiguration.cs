using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class HallConfiguration : IEntityTypeConfiguration<Hall>
{
    public void Configure(EntityTypeBuilder<Hall> builder)
    {
        builder.Property(x => x.Name).HasMaxLength(100);

        builder.HasOne(x => x.Cinema).WithMany(x => x.Halls)
               .HasForeignKey(x => x.CinemaId).OnDelete(DeleteBehavior.Restrict);
    }
}

using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class ShowtimeConfiguration : IEntityTypeConfiguration<Showtime>
{
    public void Configure(EntityTypeBuilder<Showtime> builder)
    {
        builder.HasOne(x => x.Movie).WithMany()
               .HasForeignKey(x => x.MovieId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Hall).WithMany()
               .HasForeignKey(x => x.HallId).OnDelete(DeleteBehavior.Restrict);
    }
}

using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class ScreeningRequestConfiguration : IEntityTypeConfiguration<ScreeningRequest>
{
    public void Configure(EntityTypeBuilder<ScreeningRequest> builder)
    {
        builder.HasOne(x => x.Movie).WithMany()
               .HasForeignKey(x => x.MovieId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Cinema).WithMany()
               .HasForeignKey(x => x.CinemaId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.CreatedByUser).WithMany()
               .HasForeignKey(x => x.CreatedByUserId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Hall).WithMany()
               .HasForeignKey(x => x.HallId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Showtime).WithOne()
               .HasForeignKey<ScreeningRequest>(x => x.ShowtimeId).OnDelete(DeleteBehavior.Restrict);
    }
}

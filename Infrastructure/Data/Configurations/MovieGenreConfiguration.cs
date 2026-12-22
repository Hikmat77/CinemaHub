using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class MovieGenreConfiguration : IEntityTypeConfiguration<MovieGenre>
{
    public void Configure(EntityTypeBuilder<MovieGenre> builder)
    {
        builder.HasOne(x => x.Movie).WithMany(x => x.MovieGenres)
               .HasForeignKey(x => x.MovieId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Genre).WithMany(x => x.MovieGenres)
               .HasForeignKey(x => x.GenreId).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.MovieId, x.GenreId }).IsUnique();
    }
}

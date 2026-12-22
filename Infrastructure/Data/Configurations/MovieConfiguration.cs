using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class MovieConfiguration : IEntityTypeConfiguration<Movie>
{
    public void Configure(EntityTypeBuilder<Movie> builder)
    {
        builder.Property(x => x.Title).HasMaxLength(200);
        builder.Property(x => x.Description).HasMaxLength(4000);
        builder.Property(x => x.PosterUrl).HasMaxLength(500);
        builder.Property(x => x.TrailerUrl).HasMaxLength(500);
        builder.Property(x => x.Director).HasMaxLength(150);
        builder.Property(x => x.Language).HasMaxLength(50);
    }
}

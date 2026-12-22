using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class ReviewConfiguration : IEntityTypeConfiguration<Review>
{
    public void Configure(EntityTypeBuilder<Review> builder)
    {
        builder.Property(x => x.Text).HasMaxLength(2000);

        builder.HasOne(x => x.Movie).WithMany(x => x.Reviews)
               .HasForeignKey(x => x.MovieId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.User).WithMany()
               .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.MovieId, x.UserId }).IsUnique();
    }
}

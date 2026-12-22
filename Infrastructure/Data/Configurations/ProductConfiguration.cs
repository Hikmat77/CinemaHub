using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.Property(x => x.Name).HasMaxLength(150);

        builder.HasOne(x => x.Cinema).WithMany()
               .HasForeignKey(x => x.CinemaId).OnDelete(DeleteBehavior.Restrict);
    }
}

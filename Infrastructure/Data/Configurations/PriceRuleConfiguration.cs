using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class PriceRuleConfiguration : IEntityTypeConfiguration<PriceRule>
{
    public void Configure(EntityTypeBuilder<PriceRule> builder)
    {
        builder.Property(x => x.Name).HasMaxLength(150);

        builder.HasOne(x => x.Cinema).WithMany()
               .HasForeignKey(x => x.CinemaId).OnDelete(DeleteBehavior.Restrict);
    }
}

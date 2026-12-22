using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class BonusTransactionConfiguration : IEntityTypeConfiguration<BonusTransaction>
{
    public void Configure(EntityTypeBuilder<BonusTransaction> builder)
    {
        builder.HasOne(x => x.LoyaltyAccount).WithMany()
               .HasForeignKey(x => x.LoyaltyAccountId).OnDelete(DeleteBehavior.Restrict);
    }
}

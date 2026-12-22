using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class ScreeningPledgeConfiguration : IEntityTypeConfiguration<ScreeningPledge>
{
    public void Configure(EntityTypeBuilder<ScreeningPledge> builder)
    {
        builder.HasOne(x => x.ScreeningRequest).WithMany()
               .HasForeignKey(x => x.ScreeningRequestId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.User).WithMany()
               .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Payment).WithMany()
               .HasForeignKey(x => x.PaymentId).OnDelete(DeleteBehavior.Restrict);
    }
}

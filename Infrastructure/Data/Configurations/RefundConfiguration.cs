using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class RefundConfiguration : IEntityTypeConfiguration<Refund>
{
    public void Configure(EntityTypeBuilder<Refund> builder)
    {
        builder.Property(x => x.Reason).HasMaxLength(500);

        builder.HasOne(x => x.Payment).WithMany()
               .HasForeignKey(x => x.PaymentId).OnDelete(DeleteBehavior.Restrict);
    }
}

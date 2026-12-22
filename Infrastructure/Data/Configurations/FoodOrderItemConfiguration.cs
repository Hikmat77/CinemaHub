using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class FoodOrderItemConfiguration : IEntityTypeConfiguration<FoodOrderItem>
{
    public void Configure(EntityTypeBuilder<FoodOrderItem> builder)
    {
        builder.HasOne(x => x.FoodOrder).WithMany(x => x.Items)
               .HasForeignKey(x => x.FoodOrderId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(x => x.Product).WithMany()
               .HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Restrict);
    }
}

using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class TicketListingConfiguration : IEntityTypeConfiguration<TicketListing>
{
    public void Configure(EntityTypeBuilder<TicketListing> builder)
    {
        builder.HasOne(x => x.Ticket).WithMany()
               .HasForeignKey(x => x.TicketId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Seller).WithMany()
               .HasForeignKey(x => x.SellerId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Buyer).WithMany()
               .HasForeignKey(x => x.BuyerId).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => x.TicketId).IsUnique()
               .HasFilter("\"Status\" = 'Open'");
    }
}

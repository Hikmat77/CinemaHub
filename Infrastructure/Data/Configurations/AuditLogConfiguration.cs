using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class AuditLogConfiguration : IEntityTypeConfiguration<AuditLog>
{
    public void Configure(EntityTypeBuilder<AuditLog> builder)
    {
        builder.Property(x => x.Action).HasMaxLength(50);
        builder.Property(x => x.EntityName).HasMaxLength(100);
        builder.Property(x => x.OldValues).HasMaxLength(10000);
        builder.Property(x => x.NewValues).HasMaxLength(10000);
    }
}

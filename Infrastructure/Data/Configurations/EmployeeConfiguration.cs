using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class EmployeeConfiguration : IEntityTypeConfiguration<Employee>
{
    public void Configure(EntityTypeBuilder<Employee> builder)
    {
        builder.Property(x => x.Position).HasMaxLength(100);

        builder.HasOne(x => x.User).WithOne()
               .HasForeignKey<Employee>(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Cinema).WithMany()
               .HasForeignKey(x => x.CinemaId).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => x.UserId).IsUnique();
    }
}

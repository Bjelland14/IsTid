using IsTid.Models;
using Microsoft.EntityFrameworkCore;

namespace IsTid.Data;

public class IsTidDbContext : DbContext
{
    public IsTidDbContext(DbContextOptions<IsTidDbContext> options) : base(options)
    {
    }

    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<IceRink> IceRinks => Set<IceRink>();
    public DbSet<IceSurface> IceSurfaces => Set<IceSurface>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Startdata: én ishall med to isflater
        modelBuilder.Entity<IceRink>().HasData(
            new IceRink { Id = 1, Name = "Nordbyen Ishall", Address = "Isveien 1" });

        modelBuilder.Entity<IceSurface>().HasData(
            new IceSurface { Id = 1, Name = "Bane 1", IceRinkId = 1 },
            new IceSurface { Id = 2, Name = "Bane 2", IceRinkId = 1 });
    }
}
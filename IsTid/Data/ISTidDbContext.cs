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
    // Startdata: ishaller og isflater
    modelBuilder.Entity<IceRink>().HasData(
        new IceRink { Id = 1, Name = "Pilå Ishall", Address = "" },
        new IceRink { Id = 2, Name = "Vågen Ishall", Address = "" });

    modelBuilder.Entity<IceSurface>().HasData(
        new IceSurface { Id = 1, Name = "Hovedbanen", IceRinkId = 1 },
        new IceSurface { Id = 2, Name = "Hovedbanen", IceRinkId = 2 });
    }
}
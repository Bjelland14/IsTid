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
    public DbSet<Watch> Watches => Set<Watch>();
    public DbSet<Notification> Notifications => Set<Notification>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Startdata: ishaller med åpningstider
        modelBuilder.Entity<IceRink>().HasData(
            new IceRink
            {
                Id = 1,
                Name = "Pilå Ishall",
                Address = "",
                OpeningTime = new TimeOnly(7, 0),
                ClosingTime = new TimeOnly(23, 0)
            },
            new IceRink
            {
                Id = 2,
                Name = "Vågen Ishall",
                Address = "",
                OpeningTime = new TimeOnly(8, 0),
                ClosingTime = new TimeOnly(22, 0)
            });

        // Startdata: isflater
        modelBuilder.Entity<IceSurface>().HasData(
            new IceSurface { Id = 1, Name = "Hovedbanen", IceRinkId = 1 },
            new IceSurface { Id = 2, Name = "Hovedbanen", IceRinkId = 2 });
    }
}
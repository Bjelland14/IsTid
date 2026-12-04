using IsTid.Models;
using Microsoft.EntityFrameworkCore;

namespace IsTid.Data;

public class IsTidDbContext : DbContext
{
    public IsTidDbContext(DbContextOptions<IsTidDbContext> options) : base(options)
    {
    }

    public DbSet<Booking> Bookings => Set<Booking>();
}
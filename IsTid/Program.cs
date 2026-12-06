using IsTid.Data;
using IsTid.Models;
using IsTid.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
builder.Services.AddDbContext<IsTidDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("IsTid")));

// CORS: gi React-appen lov til å hente data
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseCors("Frontend");

// Sjekker om en booking overlapper med en annen på samme isflate
async Task<bool> HasOverlapAsync(IsTidDbContext db, Booking candidate, int? ignoreId = null)
{
    return await db.Bookings.AnyAsync(b =>
        b.Id != ignoreId &&
        b.IceSurfaceId == candidate.IceSurfaceId &&
        candidate.StartTime < b.EndTime &&
        candidate.EndTime > b.StartTime);
}

// ===== ISHALLER =====

// Hent alle ishaller med isflatene sine
app.MapGet("/icerinks", async (IsTidDbContext db) =>
{
    return await db.IceRinks
        .Include(r => r.IceSurfaces)
        .ToListAsync();
});

// Isvarsel: ledige og opptatte tider for en ishall på en gitt dato
app.MapGet("/icerinks/{id}/availability", async (int id, DateOnly date, IsTidDbContext db) =>
{
    var rink = await db.IceRinks
        .Include(r => r.IceSurfaces)
        .FirstOrDefaultAsync(r => r.Id == id);

    if (rink is null)
    {
        return Results.NotFound();
    }

    var dayStart = date.ToDateTime(rink.OpeningTime);
    var dayEnd = date.ToDateTime(rink.ClosingTime);
    var surfaceIds = rink.IceSurfaces.Select(s => s.Id).ToList();

    var bookings = await db.Bookings
        .Where(b => surfaceIds.Contains(b.IceSurfaceId)
                 && b.StartTime < dayEnd
                 && b.EndTime > dayStart)
        .ToListAsync();

    var result = rink.IceSurfaces
        .Select(surface => new SurfaceAvailability(
            surface.Id,
            surface.Name,
            AvailabilityCalculator.Calculate(
                dayStart,
                dayEnd,
                bookings.Where(b => b.IceSurfaceId == surface.Id))))
        .ToList();

    return Results.Ok(result);
});

// ===== BOOKINGER =====

// Hent alle bookinger
app.MapGet("/bookings", async (IsTidDbContext db) =>
{
    return await db.Bookings
        .Include(b => b.IceSurface)
        .ToListAsync();
});

// Hent én booking
app.MapGet("/bookings/{id}", async (int id, IsTidDbContext db) =>
{
    var booking = await db.Bookings
        .Include(b => b.IceSurface)
        .FirstOrDefaultAsync(b => b.Id == id);

    return booking is null ? Results.NotFound() : Results.Ok(booking);
});

// Opprett en booking
app.MapPost("/bookings", async (Booking newBooking, IsTidDbContext db) =>
{
    if (!await db.IceSurfaces.AnyAsync(s => s.Id == newBooking.IceSurfaceId))
    {
        return Results.BadRequest("Isflaten finnes ikke.");
    }

    if (newBooking.EndTime <= newBooking.StartTime)
    {
        return Results.BadRequest("Sluttid må være etter starttid.");
    }

    if (await HasOverlapAsync(db, newBooking))
    {
        return Results.Conflict("Isflaten er allerede booket i dette tidsrommet.");
    }

    newBooking.Id = 0;
    newBooking.IceSurface = null;
    db.Bookings.Add(newBooking);
    await db.SaveChangesAsync();

    return Results.Created($"/bookings/{newBooking.Id}", newBooking);
});

// Endre en booking
app.MapPut("/bookings/{id}", async (int id, Booking updatedBooking, IsTidDbContext db) =>
{
    var booking = await db.Bookings.FindAsync(id);
    if (booking is null)
    {
        return Results.NotFound();
    }

    if (!await db.IceSurfaces.AnyAsync(s => s.Id == updatedBooking.IceSurfaceId))
    {
        return Results.BadRequest("Isflaten finnes ikke.");
    }

    if (updatedBooking.EndTime <= updatedBooking.StartTime)
    {
        return Results.BadRequest("Sluttid må være etter starttid.");
    }

    if (await HasOverlapAsync(db, updatedBooking, id))
    {
        return Results.Conflict("Isflaten er allerede booket i dette tidsrommet.");
    }

    booking.IceSurfaceId = updatedBooking.IceSurfaceId;
    booking.StartTime = updatedBooking.StartTime;
    booking.EndTime = updatedBooking.EndTime;
    booking.Activity = updatedBooking.Activity;
    booking.BookedBy = updatedBooking.BookedBy;

    await db.SaveChangesAsync();
    return Results.Ok(booking);
});

// Slett en booking
app.MapDelete("/bookings/{id}", async (int id, IsTidDbContext db) =>
{
    var booking = await db.Bookings.FindAsync(id);
    if (booking is null)
    {
        return Results.NotFound();
    }

    db.Bookings.Remove(booking);
    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.Run();
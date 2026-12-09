using System.Text.Json.Serialization;
using IsTid.Data;
using IsTid.Models;
using IsTid.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
builder.Services.AddDbContext<IsTidDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("IsTid")));

// Vis enum-verdier som tekst i JSON ("Active" i stedet for 0)
builder.Services.ConfigureHttpJsonOptions(options =>
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));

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

// Sjekker om en booking overlapper med en annen AKTIV booking på samme isflate
async Task<bool> HasOverlapAsync(IsTidDbContext db, Booking candidate, int? ignoreId = null)
{
    return await db.Bookings.AnyAsync(b =>
        b.Id != ignoreId &&
        b.Status == BookingStatus.Active &&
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

// Isvarsel: ledige, opptatte og Restis-tider for en ishall på en gitt dato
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

    // Hent både aktive og frigitte bookinger denne dagen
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
                bookings.Where(b => b.IceSurfaceId == surface.Id && b.Status == BookingStatus.Active),
                bookings.Where(b => b.IceSurfaceId == surface.Id && b.Status == BookingStatus.Released))))
        .ToList();

    return Results.Ok(result);
});

// ===== RESTIS =====

// Restis-listen: frigitt istid fremover, på tvers av alle haller
app.MapGet("/restis", async (IsTidDbContext db) =>
{
    var now = DateTime.Now;

    var restis = await (
        from b in db.Bookings
        join s in db.IceSurfaces on b.IceSurfaceId equals s.Id
        join r in db.IceRinks on s.IceRinkId equals r.Id
        where b.Status == BookingStatus.Released
              && b.EndTime > now
              // Ikke vis tid som noen allerede har booket på nytt
              && !db.Bookings.Any(a =>
                    a.Status == BookingStatus.Active
                    && a.IceSurfaceId == b.IceSurfaceId
                    && a.StartTime < b.EndTime
                    && a.EndTime > b.StartTime)
        orderby b.StartTime
        select new RestisSlot(b.Id, r.Name, s.Name, b.StartTime, b.EndTime, b.ReleasedAt)
    ).ToListAsync();

    return Results.Ok(restis);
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
    newBooking.Status = BookingStatus.Active;
    newBooking.ReleasedAt = null;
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

// Restis: frigi en booking, så andre kan bruke isen
app.MapPost("/bookings/{id}/release", async (int id, IsTidDbContext db) =>
{
    var booking = await db.Bookings.FindAsync(id);
    if (booking is null)
    {
        return Results.NotFound();
    }

    if (booking.Status == BookingStatus.Released)
    {
        return Results.BadRequest("Bookingen er allerede frigitt.");
    }

    if (booking.EndTime <= DateTime.Now)
    {
        return Results.BadRequest("Kan ikke frigi en booking som allerede er ferdig.");
    }

    booking.Status = BookingStatus.Released;
    booking.ReleasedAt = DateTime.Now;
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
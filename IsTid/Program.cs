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

// Varsle meg: lager varsler til alle som venter på tiden som ble ledig
async Task NotifyWatchersAsync(IsTidDbContext db, Booking freedBooking)
{
    var watches = await db.Watches
        .Where(w => w.IceSurfaceId == freedBooking.IceSurfaceId
                 && w.StartTime < freedBooking.EndTime
                 && w.EndTime > freedBooking.StartTime)
        .ToListAsync();

    if (watches.Count == 0)
    {
        return;
    }

    var surface = await db.IceSurfaces.FindAsync(freedBooking.IceSurfaceId);
    var rink = surface is null ? null : await db.IceRinks.FindAsync(surface.IceRinkId);

    var message =
        $"{rink?.Name} – {surface?.Name} ble ledig " +
        $"{freedBooking.StartTime:dd.MM} kl. {freedBooking.StartTime:HH:mm}–{freedBooking.EndTime:HH:mm}!";

    foreach (var watch in watches)
    {
        // Unngå doble varsler for samme ønske og samme booking
        var alreadyNotified = await db.Notifications.AnyAsync(n =>
            n.WatchId == watch.Id && n.BookingId == freedBooking.Id);

        if (alreadyNotified)
        {
            continue;
        }

        db.Notifications.Add(new Notification
        {
            WatchId = watch.Id,
            BookingId = freedBooking.Id,
            Email = watch.Email,
            Message = message,
            CreatedAt = DateTime.Now
        });
    }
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
              && !db.Bookings.Any(a =>
                    a.Status == BookingStatus.Active
                    && a.IceSurfaceId == b.IceSurfaceId
                    && a.StartTime < b.EndTime
                    && a.EndTime > b.StartTime)
        orderby b.StartTime
        select new RestisSlot(b.Id, r.Id, r.Name, s.Name, b.StartTime, b.EndTime, b.ReleasedAt)
    ).ToListAsync();

    return Results.Ok(restis);
});

// ===== VARSLE MEG =====

// Opprett et ønske om varsel
app.MapPost("/watches", async (Watch newWatch, IsTidDbContext db) =>
{
    if (!await db.IceSurfaces.AnyAsync(s => s.Id == newWatch.IceSurfaceId))
    {
        return Results.BadRequest("Isflaten finnes ikke.");
    }

    if (newWatch.EndTime <= newWatch.StartTime)
    {
        return Results.BadRequest("Sluttid må være etter starttid.");
    }

    if (string.IsNullOrWhiteSpace(newWatch.Email) || !newWatch.Email.Contains('@'))
    {
        return Results.BadRequest("Skriv inn en gyldig e-postadresse.");
    }

    newWatch.Id = 0;
    newWatch.Email = newWatch.Email.Trim().ToLowerInvariant();
    newWatch.CreatedAt = DateTime.Now;
    db.Watches.Add(newWatch);
    await db.SaveChangesAsync();

    return Results.Created($"/watches/{newWatch.Id}", newWatch);
});

// Hent varsler for en e-postadresse (nyeste først)
app.MapGet("/notifications", async (string email, IsTidDbContext db) =>
{
    var normalizedEmail = email.Trim().ToLowerInvariant();

    return await db.Notifications
        .Where(n => n.Email == normalizedEmail)
        .OrderByDescending(n => n.CreatedAt)
        .ToListAsync();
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

    await NotifyWatchersAsync(db, booking); // Varsle de som venter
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

    // Sletter man en aktiv booking i fremtiden, blir tiden også ledig
    if (booking.Status == BookingStatus.Active && booking.EndTime > DateTime.Now)
    {
        await NotifyWatchersAsync(db, booking);
    }

    db.Bookings.Remove(booking);
    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.Run();
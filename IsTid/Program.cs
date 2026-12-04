using IsTid.Data;
using IsTid.Models;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
builder.Services.AddDbContext<IsTidDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("IsTid")));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

// Sjekker om en booking overlapper med en annen på samme isflate
async Task<bool> HasOverlapAsync(IsTidDbContext db, Booking candidate, int? ignoreId = null)
{
    return await db.Bookings.AnyAsync(b =>
        b.Id != ignoreId &&
        b.IceSurface == candidate.IceSurface &&
        candidate.StartTime < b.EndTime &&
        candidate.EndTime > b.StartTime);
}

// Hent alle bookinger
app.MapGet("/bookings", async (IsTidDbContext db) =>
{
    return await db.Bookings.ToListAsync();
});

// Hent én booking
app.MapGet("/bookings/{id}", async (int id, IsTidDbContext db) =>
{
    var booking = await db.Bookings.FindAsync(id);
    return booking is null ? Results.NotFound() : Results.Ok(booking);
});

// Opprett en booking
app.MapPost("/bookings", async (Booking newBooking, IsTidDbContext db) =>
{
    if (newBooking.EndTime <= newBooking.StartTime)
    {
        return Results.BadRequest("Sluttid må være etter starttid.");
    }

    if (await HasOverlapAsync(db, newBooking))
    {
        return Results.Conflict("Isflaten er allerede booket i dette tidsrommet.");
    }

    newBooking.Id = 0; // Databasen lager id-en selv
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

    if (updatedBooking.EndTime <= updatedBooking.StartTime)
    {
        return Results.BadRequest("Sluttid må være etter starttid.");
    }

    if (await HasOverlapAsync(db, updatedBooking, id))
    {
        return Results.Conflict("Isflaten er allerede booket i dette tidsrommet.");
    }

    booking.IceSurface = updatedBooking.IceSurface;
    booking.StartTime = updatedBooking.StartTime;
    booking.EndTime = updatedBooking.EndTime;
    booking.Activity = updatedBooking.Activity;
    booking.BookedBy = updatedBooking.BookedBy;

    await db.SaveChangesAsync();
    return Results.Ok(booking);
});

// Sletter en booking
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
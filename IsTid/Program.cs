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

var bookings = new List<Booking>
{
    new Booking
    {
        Id = 1,
        IceSurface = "Bane 1",
        StartTime = new DateTime(2026, 12, 5, 17, 0, 0),
        EndTime = new DateTime(2026, 12, 5, 18, 30, 0),
        Activity = "Trening",
        BookedBy = "U16-laget"
    },
    new Booking
    {
        Id = 2,
        IceSurface = "Bane 1",
        StartTime = new DateTime(2026, 12, 6, 12, 0, 0),
        EndTime = new DateTime(2026, 12, 6, 14, 0, 0),
        Activity = "Publikumsskøyting",
        BookedBy = "Ishallen"
    }
};

// Sjekker om en booking overlapper med en annen på samme isflate
bool HasOverlap(Booking candidate, int? ignoreId = null)
{
    return bookings.Any(b =>
        b.Id != ignoreId &&
        b.IceSurface == candidate.IceSurface &&
        candidate.StartTime < b.EndTime &&
        candidate.EndTime > b.StartTime);
}

// Hent alle bookinger
app.MapGet("/bookings", () => bookings);

// Hent én booking
app.MapGet("/bookings/{id}", (int id) =>
{
    var booking = bookings.FirstOrDefault(b => b.Id == id);
    return booking is null ? Results.NotFound() : Results.Ok(booking);
});

// Opprett en booking
app.MapPost("/bookings", (Booking newBooking) =>
{
    if (newBooking.EndTime <= newBooking.StartTime)
    {
        return Results.BadRequest("Sluttid må være etter starttid.");
    }

    if (HasOverlap(newBooking))
    {
        return Results.Conflict("Isflaten er allerede booket i dette tidsrommet.");
    }

    newBooking.Id = bookings.Count == 0 ? 1 : bookings.Max(b => b.Id) + 1;
    bookings.Add(newBooking);
    return Results.Created($"/bookings/{newBooking.Id}", newBooking);
});

// Endre en booking
app.MapPut("/bookings/{id}", (int id, Booking updatedBooking) =>
{
    var booking = bookings.FirstOrDefault(b => b.Id == id);
    if (booking is null)
    {
        return Results.NotFound();
    }

    if (updatedBooking.EndTime <= updatedBooking.StartTime)
    {
        return Results.BadRequest("Sluttid må være etter starttid.");
    }

    if (HasOverlap(updatedBooking, id))
    {
        return Results.Conflict("Isflaten er allerede booket i dette tidsrommet.");
    }

    booking.IceSurface = updatedBooking.IceSurface;
    booking.StartTime = updatedBooking.StartTime;
    booking.EndTime = updatedBooking.EndTime;
    booking.Activity = updatedBooking.Activity;
    booking.BookedBy = updatedBooking.BookedBy;

    return Results.Ok(booking);
});

// Slett en booking
app.MapDelete("/bookings/{id}", (int id) =>
{
    var booking = bookings.FirstOrDefault(b => b.Id == id);
    if (booking is null)
    {
        return Results.NotFound();
    }

    bookings.Remove(booking);
    return Results.NoContent();
});

app.Run();
using IsTid.Models;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();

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

app.MapGet("/bookings", () => bookings);


app.MapGet("/bookings/{id}", (int id) =>
{
    var booking = bookings.FirstOrDefault(b => b.Id == id);
    return booking is null ? Results.NotFound() : Results.Ok(booking);
});

app.MapPost("/bookings", (Booking newBooking) =>
{
    newBooking.Id = bookings.Count == 0 ? 1 : bookings.Max(b => b.Id) + 1;
    bookings.Add(newBooking);
    return Results.Created($"/bookings/{newBooking.Id}", newBooking);
});

app.Run();
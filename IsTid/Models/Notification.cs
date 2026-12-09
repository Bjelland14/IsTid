namespace IsTid.Models;

// Et varsel som ble laget fordi en tid ble ledig
public class Notification
{
    public int Id { get; set; }
    public int WatchId { get; set; }
    public int BookingId { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
namespace IsTid.Models;

public class Booking
{
    public int Id { get; set; }
    public int IceSurfaceId { get; set; }
    public IceSurface? IceSurface { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public string Activity { get; set; } = string.Empty;
    public string BookedBy { get; set; } = string.Empty;

    public BookingStatus Status { get; set; } = BookingStatus.Active;
    public DateTime? ReleasedAt { get; set; }
}
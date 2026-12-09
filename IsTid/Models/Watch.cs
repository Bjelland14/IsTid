namespace IsTid.Models;

// Et ønske om å få beskjed hvis en tid blir ledig
public class Watch
{
    public int Id { get; set; }
    public int IceSurfaceId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public string Email { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
namespace IsTid.Models;

public class IceRink
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public TimeOnly OpeningTime { get; set; }
    public TimeOnly ClosingTime { get; set; }

    public List<IceSurface> IceSurfaces { get; set; } = new();
}
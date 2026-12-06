namespace IsTid.Models;

// Ett tidsrom i isvarselet: enten ledig eller opptatt
public record TimeSlot(DateTime Start, DateTime End, bool IsAvailable, string? Activity);

// Isvarselet for én isflate
public record SurfaceAvailability(int IceSurfaceId, string IceSurfaceName, List<TimeSlot> Slots);
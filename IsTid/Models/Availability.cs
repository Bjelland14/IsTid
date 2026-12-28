namespace IsTid.Models;

// Ett tidsrom i isvarselet: ledig, opptatt eller Restis
public record TimeSlot(DateTime Start, DateTime End, bool IsAvailable, string? Activity, bool IsRestis, int? BookingId = null);

// Isvarselet for én isflate
public record SurfaceAvailability(int IceSurfaceId, string IceSurfaceName, List<TimeSlot> Slots);

// Én frigitt istid i Restis-listen
public record RestisSlot(
    int BookingId,
    int IceRinkId,
    string IceRinkName,
    string IceSurfaceName,
    DateTime StartTime,
    DateTime EndTime,
    DateTime? ReleasedAt);
using IsTid.Models;

namespace IsTid.Services;

public static class AvailabilityCalculator
{
    public static List<TimeSlot> Calculate(DateTime dayStart, DateTime dayEnd, IEnumerable<Booking> bookings)
    {
        var slots = new List<TimeSlot>();
        var cursor = dayStart; 

        foreach (var booking in bookings.OrderBy(b => b.StartTime))
        {
            
            var start = booking.StartTime < dayStart ? dayStart : booking.StartTime;
            var end = booking.EndTime > dayEnd ? dayEnd : booking.EndTime;

            if (end <= cursor)
            {
                continue; // Allerede dekket, hopp over
            }

           
            if (start > cursor)
            {
                slots.Add(new TimeSlot(cursor, start, true, null));
            }

            // Selve bookingen er opptatt
            var busyStart = start < cursor ? cursor : start;
            slots.Add(new TimeSlot(busyStart, end, false, booking.Activity));

            cursor = end; 
        }

        // Ledig resten av dagen etter siste booking
        if (cursor < dayEnd)
        {
            slots.Add(new TimeSlot(cursor, dayEnd, true, null));
        }

        return slots;
    }
}
using IsTid.Models;

namespace IsTid.Services;

public static class AvailabilityCalculator
{
    public static List<TimeSlot> Calculate(
        DateTime dayStart,
        DateTime dayEnd,
        IEnumerable<Booking> activeBookings,
        IEnumerable<Booking> releasedBookings)
    {
        // Runde 1: ledig og opptatt fra aktive bookinger
        var baseSlots = CalculateFreeAndBusy(dayStart, dayEnd, activeBookings);

        // Runde 2: merk ledig tid som Restis der den overlapper med frigitte bookinger
        var released = releasedBookings.OrderBy(b => b.StartTime).ToList();
        var result = new List<TimeSlot>();

        foreach (var slot in baseSlots)
        {
            if (!slot.IsAvailable)
            {
                result.Add(slot); // Opptatt tid beholdes som den er
                continue;
            }

            var cursor = slot.Start;

            foreach (var booking in released)
            {
                // Den delen av den frigitte bookingen som ligger inni dette ledige tidsrommet
                var start = booking.StartTime > slot.Start ? booking.StartTime : slot.Start;
                var end = booking.EndTime < slot.End ? booking.EndTime : slot.End;

                if (end <= start || end <= cursor)
                {
                    continue; // Ingen overlapp, eller allerede dekket
                }

                if (start < cursor)
                {
                    start = cursor;
                }

                // Vanlig ledig tid før Restis-delen
                if (start > cursor)
                {
                    result.Add(new TimeSlot(cursor, start, true, null, false));
                }

                // Restis!
                result.Add(new TimeSlot(start, end, true, null, true));
                cursor = end;
            }

            // Vanlig ledig tid etter siste Restis-del
            if (cursor < slot.End)
            {
                result.Add(new TimeSlot(cursor, slot.End, true, null, false));
            }
        }

        return result;
    }

    // Peker-algoritmen: finner ledige og opptatte tidsrom
    private static List<TimeSlot> CalculateFreeAndBusy(
        DateTime dayStart,
        DateTime dayEnd,
        IEnumerable<Booking> bookings)
    {
        var slots = new List<TimeSlot>();
        var cursor = dayStart;

        foreach (var booking in bookings.OrderBy(b => b.StartTime))
        {
            var start = booking.StartTime < dayStart ? dayStart : booking.StartTime;
            var end = booking.EndTime > dayEnd ? dayEnd : booking.EndTime;

            if (end <= cursor)
            {
                continue;
            }

            if (start > cursor)
            {
                slots.Add(new TimeSlot(cursor, start, true, null, false));
            }

            // Opptatt tid får med seg id-en til bookingen, så den kan frigis fra appen
            var busyStart = start < cursor ? cursor : start;
            slots.Add(new TimeSlot(busyStart, end, false, booking.Activity, false, booking.Id));

            cursor = end;
        }

        if (cursor < dayEnd)
        {
            slots.Add(new TimeSlot(cursor, dayEnd, true, null, false));
        }

        return slots;
    }
}
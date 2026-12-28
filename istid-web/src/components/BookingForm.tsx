import { useState, type SyntheticEvent } from "react";
import { formatTime } from "../format";

const API_URL = "http://localhost:5072";

const ACTIVITY_OPTIONS = [
  { value: "Trening", label: "Ishockey – trening" },
  { value: "Kamp", label: "Ishockey – kamp" },
  { value: "Publikumsskøyting", label: "Publikumsskøyting" },
  { value: "Kunstløp", label: "Kunstløp" },
];

// Foreslår en sluttid én time etter start, men ikke etter slutten av det ledige tidsrommet
function suggestEnd(start: string, latest: string) {
  const [hours, minutes] = start.split(":").map(Number);
  const total = Math.min(hours * 60 + minutes + 60, 23 * 60 + 59);
  const suggestion = `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  return suggestion < latest ? suggestion : latest;
}

type BookingFormProps = {
  iceSurfaceId: number;
  slotStart: string;
  slotEnd: string;
  isRestis: boolean;
  onBooked: () => void;
};

export function BookingForm({ iceSurfaceId, slotStart, slotEnd, isRestis, onBooked }: BookingFormProps) {
  const day = slotStart.slice(0, 10);
  const earliest = formatTime(slotStart);
  const latest = formatTime(slotEnd);

  const [open, setOpen] = useState(false);
  const [activity, setActivity] = useState(ACTIVITY_OPTIONS[0].value);
  const [bookedBy, setBookedBy] = useState("");
  const [start, setStart] = useState(earliest);
  const [end, setEnd] = useState(() => suggestEnd(earliest, latest));
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const idPrefix = `book-${iceSurfaceId}-${slotStart}`;

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    // Sjekk i nettleseren først, så brukeren får raskt svar
    if (start < earliest || end > latest) {
      setError(`Velg en tid mellom ${earliest} og ${latest}.`);
      return;
    }

    setSending(true);

    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          iceSurfaceId,
          startTime: `${day}T${start}:00`,
          endTime: `${day}T${end}:00`,
          activity,
          bookedBy,
        }),
      });

      if (!response.ok) {
        // Backend sender feilmeldingen som en JSON-tekst
        const message = await response.json().catch(() => null);
        throw new Error(typeof message === "string" ? message : "Noe gikk galt.");
      }

      setSending(false);
      setOpen(false);
      onBooked();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Noe gikk galt.");
      setSending(false);
    }
  }

  if (!open) {
    return (
      <button type="button" className="book__button" onClick={() => setOpen(true)}>
        {isRestis ? "Book Restis" : "Book"}
      </button>
    );
  }

  return (
    <form className="book__form" onSubmit={handleSubmit}>
      <p className="book__hint">
        Ledig {earliest}–{latest}. Velg aktivitet og tid.
      </p>

      <div className="book__fields">
        <div className="book__field">
          <label htmlFor={`${idPrefix}-activity`}>Aktivitet</label>
          <select
            id={`${idPrefix}-activity`}
            value={activity}
            onChange={(event) => setActivity(event.target.value)}
          >
            {ACTIVITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="book__field">
          <label htmlFor={`${idPrefix}-who`}>Hvem booker?</label>
          <input
            id={`${idPrefix}-who`}
            type="text"
            required
            placeholder="For eksempel U14-laget"
            value={bookedBy}
            onChange={(event) => setBookedBy(event.target.value)}
          />
        </div>

        <div className="book__field">
          <label htmlFor={`${idPrefix}-start`}>Fra</label>
          <input
            id={`${idPrefix}-start`}
            type="time"
            required
            step={900}
            min={earliest}
            max={latest}
            value={start}
            onChange={(event) => setStart(event.target.value)}
          />
        </div>

        <div className="book__field">
          <label htmlFor={`${idPrefix}-end`}>Til</label>
          <input
            id={`${idPrefix}-end`}
            type="time"
            required
            step={900}
            min={earliest}
            max={latest}
            value={end}
            onChange={(event) => setEnd(event.target.value)}
          />
        </div>
      </div>

      {error && <p role="alert" className="error">{error}</p>}

      <div className="book__buttons">
        <button type="submit" className="book__submit" disabled={sending}>
          {sending ? "Booker …" : "Bekreft booking"}
        </button>
        <button type="button" className="book__cancel" onClick={() => setOpen(false)}>
          Avbryt
        </button>
      </div>
    </form>
  );
}
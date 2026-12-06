import { useEffect, useState } from "react";
import type { SurfaceAvailability } from "./types";
import "./App.css";

const API_URL = "http://localhost:5072";

// "2026-12-05T17:00:00" → "17:00"
function formatTime(isoString: string) {
  return isoString.slice(11, 16);
}

type AvailabilityResult = {
  date: string;
  surfaces: SurfaceAvailability[];
  error: string | null;
};

function App() {
  const [date, setDate] = useState("2026-12-05");
  const [result, setResult] = useState<AvailabilityResult | null>(null);

  // Avledet state: vi laster hvis resultatet ikke gjelder valgt dato ennå
  const loading = result?.date !== date;

  useEffect(() => {
    let ignore = false;

    fetch(`${API_URL}/icerinks/1/availability?date=${date}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }
        return response.json();
      })
      .then((data: SurfaceAvailability[]) => {
        if (!ignore) {
          setResult({ date, surfaces: data, error: null });
        }
      })
      .catch(() => {
        if (!ignore) {
          setResult({
            date,
            surfaces: [],
            error: "Kunne ikke hente isvarselet. Kjører backend?",
          });
        }
      });

    // Rydder opp hvis datoen endres før svaret kommer
    return () => {
      ignore = true;
    };
  }, [date]);

  return (
    <main className="app">
      <h1>IsTid</h1>
      <p className="subtitle">Isvarsel for Pilå Ishall</p>

      <label htmlFor="date">Velg dato</label>
      <input
        id="date"
        type="date"
        value={date}
        onChange={(event) => setDate(event.target.value)}
      />

      {loading && <p>Henter isvarsel …</p>}

      {!loading && result?.error && (
        <p role="alert" className="error">{result.error}</p>
      )}

      {!loading &&
        result?.surfaces.map((surface) => (
          <section
            key={surface.iceSurfaceId}
            aria-labelledby={`surface-${surface.iceSurfaceId}`}
          >
            <h2 id={`surface-${surface.iceSurfaceId}`}>{surface.iceSurfaceName}</h2>

            <ul className="slots">
              {surface.slots.map((slot) => (
                <li
                  key={slot.start}
                  className={slot.isAvailable ? "slot slot--free" : "slot slot--busy"}
                >
                  <span className="slot__time">
                    {formatTime(slot.start)}–{formatTime(slot.end)}
                  </span>
                  <span className="slot__status">
                    {slot.isAvailable
                      ? "Ledig"
                      : `Opptatt${slot.activity ? ` – ${slot.activity}` : ""}`}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </main>
  );
}

export default App;
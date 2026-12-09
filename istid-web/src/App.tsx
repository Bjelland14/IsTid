import { useEffect, useState } from "react";
import type { IceRink, SurfaceAvailability } from "./types";
import "./App.css";

const API_URL = "http://localhost:5072";


function formatTime(isoString: string) {
  return isoString.slice(11, 16);
}

type AvailabilityResult = {
  key: string;
  surfaces: SurfaceAvailability[];
  error: string | null;
};

function App() {
  const [rinks, setRinks] = useState<IceRink[]>([]);
  const [rinkId, setRinkId] = useState(1);
  const [date, setDate] = useState("2026-12-05");
  const [result, setResult] = useState<AvailabilityResult | null>(null);

  // Hvilken kombinasjon av hall og dato man vil vise
  const key = `${rinkId}-${date}`;

  // Avledet state: man laster hvis resultatet ikke gjelder valgt hall og dato ennå
  const loading = result?.key !== key;

  const selectedRink = rinks.find((rink) => rink.id === rinkId);

  // Hent alle ishaller én gang når siden åpnes
  useEffect(() => {
    let ignore = false;

    fetch(`${API_URL}/icerinks`)
      .then((response) => response.json())
      .then((data: IceRink[]) => {
        if (!ignore) {
          setRinks(data);
        }
      })
      .catch(() => {
        // Feilen vises allerede av isvarselet under
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Henter isvarselet hver gang hall eller dato endres
  useEffect(() => {
    let ignore = false;

    fetch(`${API_URL}/icerinks/${rinkId}/availability?date=${date}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }
        return response.json();
      })
      .then((data: SurfaceAvailability[]) => {
        if (!ignore) {
          setResult({ key: `${rinkId}-${date}`, surfaces: data, error: null });
        }
      })
      .catch(() => {
        if (!ignore) {
          setResult({
            key: `${rinkId}-${date}`,
            surfaces: [],
            error: "Kunne ikke hente isvarselet. Kjører backend?",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [rinkId, date]);

  return (
    <main className="app">
      <h1>IsTid</h1>
      <p className="subtitle">
        {selectedRink
          ? `Isvarsel for ${selectedRink.name} · Åpent ${selectedRink.openingTime.slice(0, 5)}–${selectedRink.closingTime.slice(0, 5)}`
          : "Isvarsel"}
      </p>

      <div className="controls">
        <div>
          <label htmlFor="rink">Velg ishall</label>
          <select
            id="rink"
            value={rinkId}
            onChange={(event) => setRinkId(Number(event.target.value))}
          >
            {rinks.map((rink) => (
              <option key={rink.id} value={rink.id}>
                {rink.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="date">Velg dato</label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
      </div>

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
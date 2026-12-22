import { useEffect, useState } from "react";
import type { IceRink, RestisSlot, SurfaceAvailability, TimeSlot } from "./types";
import "./App.css";
import { WatchButton } from "./components/WatchButton";
import { MyNotifications } from "./components/MyNotifications";
import { Header } from "./components/Header.tsx";
import { Hero } from "./components/Hero.tsx";
import { NowStatus } from "./components/NowStatus.tsx";

const API_URL = "http://localhost:5072";

// "2026-12-05T17:00:00" → "17:00"
function formatTime(isoString: string) {
  return isoString.slice(11, 16);
}

// "2026-12-13T19:00:00" → "søndag 13. desember"
function formatDate(isoString: string) {
  return new Date(isoString).toLocaleDateString("nb-NO", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

// Velger CSS-klasse og tekst for et tidsrom
function describeSlot(slot: TimeSlot) {
  if (slot.isRestis) {
    return { className: "slot slot--restis", label: "Restis – ledig" };
  }
  if (slot.isAvailable) {
    return { className: "slot slot--free", label: "Ledig" };
  }
  return {
    className: "slot slot--busy",
    label: `Opptatt${slot.activity ? ` – ${slot.activity}` : ""}`,
  };
}

type AvailabilityResult = {
  key: string;
  surfaces: SurfaceAvailability[];
  error: string | null;
};

function App() {
  const [rinks, setRinks] = useState<IceRink[]>([]);
  const [restis, setRestis] = useState<RestisSlot[]>([]);
  const [rinkId, setRinkId] = useState(1);
  const [date, setDate] = useState("2026-12-12");
  const [result, setResult] = useState<AvailabilityResult | null>(null);

  const key = `${rinkId}-${date}`;
  const loading = result?.key !== key;
  const selectedRink = rinks.find((rink) => rink.id === rinkId);

  // Hent ishaller og Restis-listen én gang når siden åpnes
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
        // Feilen vises av isvarselet under
      });

    fetch(`${API_URL}/restis`)
      .then((response) => response.json())
      .then((data: RestisSlot[]) => {
        if (!ignore) {
          setRestis(data);
        }
      })
      .catch(() => {
        // Restis-listen er ikke kritisk, vi viser den bare hvis den finnes
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Hent isvarselet hver gang hall eller dato endres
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
    <>
      <Header />
      <Hero />
      <NowStatus rinks={rinks} />
      <main className="app">

      {/* ===== RESTIS-LISTEN ===== */}
      <section className="restis" aria-labelledby="restis-heading">
        <h2 id="restis-heading">🧊 Restis – ledig is som ellers går til spille</h2>

        {restis.length === 0 ? (
          <p>Ingen frigitt istid akkurat nå.</p>
        ) : (
          <ul className="restis__list">
            {restis.map((item) => (
              <li key={item.bookingId} className="restis__item">
                <span className="restis__when">
                  {formatDate(item.startTime)}, {formatTime(item.startTime)}–
                  {formatTime(item.endTime)}
                </span>
                <span className="restis__where">
                  {item.iceRinkName} · {item.iceSurfaceName}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ===== ISVARSEL ===== */}
      <h2>Isvarsel</h2>
      <p className="subtitle">
        {selectedRink
          ? `${selectedRink.name} · Åpent ${selectedRink.openingTime.slice(0, 5)}–${selectedRink.closingTime.slice(0, 5)}`
          : ""}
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
            <h3 id={`surface-${surface.iceSurfaceId}`}>{surface.iceSurfaceName}</h3>

            <ul className="slots">
              {surface.slots.map((slot) => {
                const { className, label } = describeSlot(slot);
                return (
                  <li key={slot.start} className={className}>
                    <span className="slot__time">
                      {formatTime(slot.start)}–{formatTime(slot.end)}
                    </span>
                    <span className="slot__status">{label}</span>

                    {!slot.isAvailable && (
                      <WatchButton
                        iceSurfaceId={surface.iceSurfaceId}
                        start={slot.start}
                        end={slot.end}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
                   </section>
        ))}
      {/* ===== MINE VARSLER ===== */}
      <MyNotifications />
      </main>
    </>
  );
}

export default App;
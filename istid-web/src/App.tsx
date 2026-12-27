import { useEffect, useState } from "react";
import type { IceRink, RestisSlot, SurfaceAvailability } from "./types.ts";
import "./App.css";
import { MyNotifications } from "./components/MyNotifications.tsx";
import { Header } from "./components/Header.tsx";
import { Hero } from "./components/Hero.tsx";
import { NowStatus } from "./components/NowStatus.tsx";
import { RestisList } from "./components/RestisList.tsx";
import { Isvarsel } from "./components/Isvarsel.tsx";
import { Footer } from "./components/Footer";

const API_URL = "http://localhost:5072";

type AvailabilityResult = {
  key: string;
  surfaces: SurfaceAvailability[];
  error: string | null;
};

function App() {
  const [rinks, setRinks] = useState<IceRink[]>([]);
  const [restis, setRestis] = useState<RestisSlot[]>([]);
  const [rinkId, setRinkId] = useState(1);
  const [date, setDate] = useState("2027-01-15");
  const [result, setResult] = useState<AvailabilityResult | null>(null);

  const key = `${rinkId}-${date}`;
  const loading = result?.key !== key;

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

  // Kalles når noen klikker «Se i isvarselet» i Restis-listen
  function showInIsvarsel(iceRinkId: number, newDate: string) {
    setRinkId(iceRinkId);
    setDate(newDate);
    document.getElementById("isvarsel")?.scrollIntoView();
  }

  return (
    <>
      <Header />
      <Hero />
      <NowStatus rinks={rinks} />

      <main className="app">
        <RestisList restis={restis} onShow={showInIsvarsel} />

        <Isvarsel
          rinks={rinks}
          rinkId={rinkId}
          date={date}
          onRinkChange={setRinkId}
          onDateChange={setDate}
          loading={loading}
          error={result?.error ?? null}
          surfaces={loading ? [] : (result?.surfaces ?? [])}
        />

        <MyNotifications />
      </main>
            <Footer />

    </>
  );
}

export default App;
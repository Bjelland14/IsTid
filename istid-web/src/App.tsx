import { useEffect, useState } from "react";
import type { IceRink, RestisSlot, SurfaceAvailability } from "./types";
import "./App.css";
import { MyNotifications } from "./components/MyNotifications";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { NowStatus } from "./components/NowStatus";
import { RestisList } from "./components/RestisList";
import { Isvarsel } from "./components/Isvarsel";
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

  // Øker hver gang en booking lages eller frigis, så dataene hentes på nytt
  const [refreshKey, setRefreshKey] = useState(0);

  const key = `${rinkId}-${date}-${refreshKey}`;
  const loading = result?.key !== key;

  // Hent ishallene én gang når siden åpnes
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

    return () => {
      ignore = true;
    };
  }, []);

  // Hent Restis-listen når siden åpnes, og etter hver endring
  useEffect(() => {
    let ignore = false;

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
  }, [refreshKey]);

  // Hent isvarselet når hall eller dato endres, og etter hver endring
  useEffect(() => {
    let ignore = false;
    const requestKey = `${rinkId}-${date}-${refreshKey}`;

    fetch(`${API_URL}/icerinks/${rinkId}/availability?date=${date}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }
        return response.json();
      })
      .then((data: SurfaceAvailability[]) => {
        if (!ignore) {
          setResult({ key: requestKey, surfaces: data, error: null });
        }
      })
      .catch(() => {
        if (!ignore) {
          setResult({
            key: requestKey,
            surfaces: [],
            error: "Kunne ikke hente isvarselet. Kjører backend?",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [rinkId, date, refreshKey]);

  // Kalles når noen klikker «Se i isvarselet» i Restis-listen
  function showInIsvarsel(iceRinkId: number, newDate: string) {
    setRinkId(iceRinkId);
    setDate(newDate);
    document.getElementById("isvarsel")?.scrollIntoView();
  }

  // Kalles når en booking er laget eller frigitt
  function refresh() {
    setRefreshKey((value) => value + 1);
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
          onChanged={refresh}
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
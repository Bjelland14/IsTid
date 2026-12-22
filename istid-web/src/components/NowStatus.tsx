import { useEffect, useState } from "react";
import type { IceRink, SurfaceAvailability, TimeSlot } from "../types";
import { formatTime, localIsoNow } from "../format";

const API_URL = "http://localhost:5072";

type Kind = "free" | "restis" | "busy" | "closed";

type NowCard = {
  key: string;
  rinkName: string;
  surfaceName: string;
  kind: Kind;
  label: string;
  detail: string;
};

// Finner ut hva som skjer på isflaten akkurat nå
function describeNow(slots: TimeSlot[], now: string): Pick<NowCard, "kind" | "label" | "detail"> {
  const index = slots.findIndex((slot) => slot.start <= now && now < slot.end);

  // Utenfor åpningstiden
  if (index === -1) {
    if (slots.length > 0 && now < slots[0].start) {
      return { kind: "closed", label: "Stengt", detail: `Åpner ${formatTime(slots[0].start)}` };
    }
    return { kind: "closed", label: "Stengt", detail: "Åpner igjen i morgen" };
  }

  const current = slots[index];

  // Ledig nå: finn ut hvor lenge isen er ledig sammenhengende
  if (current.isAvailable) {
    let last = index;
    while (last + 1 < slots.length && slots[last + 1].isAvailable) {
      last++;
    }

    const freeUntil = slots[last].end;
    const isEndOfDay = last === slots.length - 1;

    return {
      kind: current.isRestis ? "restis" : "free",
      label: current.isRestis ? "Restis – ledig nå" : "Ledig nå",
      detail: isEndOfDay ? "Ledig resten av dagen" : `Ledig til ${formatTime(freeUntil)}`,
    };
  }

  // Opptatt nå: finn neste ledige tid
  const nextFree = slots.slice(index + 1).find((slot) => slot.isAvailable);

  return {
    kind: "busy",
    label: "Opptatt",
    detail: nextFree ? `Ledig igjen ${formatTime(nextFree.start)}` : "Opptatt resten av dagen",
  };
}

type NowStatusProps = {
  rinks: IceRink[];
};

export function NowStatus({ rinks }: NowStatusProps) {
  const [cards, setCards] = useState<NowCard[]>([]);

  useEffect(() => {
    if (rinks.length === 0) {
      return;
    }

    let ignore = false;
    const now = localIsoNow();
    const today = now.slice(0, 10);

    // Hent dagens isvarsel for alle hallene samtidig
    Promise.all(
      rinks.map((rink) =>
        fetch(`${API_URL}/icerinks/${rink.id}/availability?date=${today}`)
          .then((response) => response.json())
          .then((surfaces: SurfaceAvailability[]) =>
            surfaces.map((surface) => ({
              key: `${rink.id}-${surface.iceSurfaceId}`,
              rinkName: rink.name,
              surfaceName: surface.iceSurfaceName,
              ...describeNow(surface.slots, now),
            }))
          )
      )
    )
      .then((results) => {
        if (!ignore) {
          setCards(results.flat());
        }
      })
      .catch(() => {
        // «Ledig nå» er en bonus. Feiler den, vises bare isvarselet under
      });

    return () => {
      ignore = true;
    };
  }, [rinks]);

  if (cards.length === 0) {
    return null;
  }

  return (
    <section className="now" aria-labelledby="now-heading">
      <h2 id="now-heading" className="visually-hidden">Ledig nå</h2>

      <div className="now__grid">
        {cards.map((card) => (
          <article key={card.key} className="now__card">
            <div>
              <p className="now__where">
                {card.rinkName} · {card.surfaceName}
              </p>
              <p className="now__detail">{card.detail}</p>
            </div>
            <span className={`now__badge now__badge--${card.kind}`}>
              <span aria-hidden="true">● </span>
              {card.label}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
import { useState } from "react";
import type { IceRink, SurfaceAvailability, TimeSlot } from "../types";
import { formatTime } from "../format";
import { activityKind, ACTIVITY_LABELS, type ActivityKind } from "../activity";
import { ActivityIcon } from "./ActivityIcon";
import { WatchButton } from "./WatchButton";

type Filter = "all" | ActivityKind;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Alle" },
  { value: "hockey", label: "Ishockey" },
  { value: "public", label: "Publikumsskøyting" },
  { value: "figure", label: "Kunstløp" },
];

// Velger farge, ikon og tekst for et tidsrom
function describeSlot(slot: TimeSlot) {
  if (slot.isRestis) {
    return { className: "iv-slot iv-slot--restis", icon: "restis" as const, label: "Restis – nylig frigitt", canWatch: false };
  }

  if (slot.isAvailable) {
    return { className: "iv-slot iv-slot--free", icon: null, label: "Ledig", canWatch: false };
  }

  const kind: ActivityKind = activityKind(slot.activity);
  const kindLabel: string = ACTIVITY_LABELS[kind];

  if (kind === "public") {
    return { className: "iv-slot iv-slot--public", icon: kind, label: "Publikumsskøyting · åpent for alle", canWatch: false };
  }

  // Vis aktiviteten bare hvis den sier noe mer enn gruppenavnet
  const activityText = slot.activity ?? "";
  const showActivity = activityText !== "" && activityText.toLowerCase() !== kindLabel.toLowerCase();

  return {
    className: "iv-slot iv-slot--busy",
    icon: kind,
    label: `Opptatt · ${kindLabel}${showActivity ? ` – ${activityText}` : ""}`,
    canWatch: true,
  };
}

// Skal tidsrommet vises med det valgte filteret?
function matchesFilter(slot: TimeSlot, filter: Filter) {
  if (filter === "all") {
    return true;
  }
  if (slot.isAvailable) {
    return false;
  }
  return activityKind(slot.activity) === filter;
}

type IsvarselProps = {
  rinks: IceRink[];
  rinkId: number;
  date: string;
  onRinkChange: (rinkId: number) => void;
  onDateChange: (date: string) => void;
  loading: boolean;
  error: string | null;
  surfaces: SurfaceAvailability[];
};

export function Isvarsel({
  rinks,
  rinkId,
  date,
  onRinkChange,
  onDateChange,
  loading,
  error,
  surfaces,
}: IsvarselProps) {
  const [filter, setFilter] = useState<Filter>("all");

  const selectedRink = rinks.find((rink) => rink.id === rinkId);
  const filterLabel = FILTERS.find((item) => item.value === filter)?.label.toLowerCase();

  return (
    <section id="isvarsel" className="isvarsel" aria-labelledby="isvarsel-heading">
      <div className="isvarsel__top">
        <div>
          <h2 id="isvarsel-heading">Isvarsel</h2>
          {selectedRink && (
            <p className="isvarsel__subtitle">
              {selectedRink.name} · Åpent {selectedRink.openingTime.slice(0, 5)}–
              {selectedRink.closingTime.slice(0, 5)}
            </p>
          )}
        </div>

        <div className="isvarsel__controls">
          <div className="isvarsel__field">
            <label htmlFor="rink">Ishall</label>
            <select
              id="rink"
              value={rinkId}
              onChange={(event) => onRinkChange(Number(event.target.value))}
            >
              {rinks.map((rink) => (
                <option key={rink.id} value={rink.id}>
                  {rink.name}
                </option>
              ))}
            </select>
          </div>

          <div className="isvarsel__field">
            <label htmlFor="date">Dato</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(event) => onDateChange(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="isvarsel__filters" role="group" aria-label="Vis aktivitet">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && <p>Henter isvarsel …</p>}

      {!loading && error && (
        <p role="alert" className="error">{error}</p>
      )}

      {!loading &&
        surfaces.map((surface) => {
          const visibleSlots = surface.slots.filter((slot) => matchesFilter(slot, filter));

          return (
            <div
              key={surface.iceSurfaceId}
              className="isvarsel__card"
              role="region"
              aria-labelledby={`surface-${surface.iceSurfaceId}`}
            >
              <h3 id={`surface-${surface.iceSurfaceId}`}>{surface.iceSurfaceName}</h3>

              {visibleSlots.length === 0 ? (
                <p className="isvarsel__empty">
                  Ingen {filterLabel} på {surface.iceSurfaceName.toLowerCase()} denne dagen.
                </p>
              ) : (
                <ul className="isvarsel__slots">
                  {visibleSlots.map((slot) => {
                    const { className, icon, label, canWatch } = describeSlot(slot);

                    return (
                      <li key={slot.start} className={className}>
                        <span className="iv-slot__time">
                          {formatTime(slot.start)}–{formatTime(slot.end)}
                        </span>
                        <span className="iv-slot__status">
                          {icon && <ActivityIcon kind={icon} />}
                          {label}
                        </span>

                        {canWatch && (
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
              )}

              <ul className="isvarsel__legend" aria-label="Fargeforklaring">
                <li><span className="isvarsel__swatch iv-slot--free" aria-hidden="true" />Ledig</li>
                <li><span className="isvarsel__swatch iv-slot--busy" aria-hidden="true" />Opptatt</li>
                <li><span className="isvarsel__swatch iv-slot--restis" aria-hidden="true" />Restis</li>
                <li><span className="isvarsel__swatch iv-slot--public" aria-hidden="true" />Publikumsskøyting</li>
              </ul>
            </div>
          );
        })}
    </section>
  );
}
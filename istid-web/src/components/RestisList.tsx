import type { RestisSlot } from "../types";
import { formatDate, formatTime } from "../format";

type RestisListProps = {
  restis: RestisSlot[];
  onShow: (iceRinkId: number, date: string) => void;
};

export function RestisList({ restis, onShow }: RestisListProps) {
  return (
    <section id="restis" className="restis" aria-labelledby="restis-heading">
      <div className="restis__header">
        <h2 id="restis-heading">Restis</h2>
        <p>Istid som klubber har frigitt. Book den før den går til spille.</p>
      </div>

      {restis.length === 0 ? (
        <p className="restis__empty">Ingen frigitt istid akkurat nå. Sjekk igjen senere!</p>
      ) : (
        <ul className="restis__list">
          {restis.map((item) => (
            <li key={item.bookingId} className="restis__item">
              <div>
                <p className="restis__when">
                  {formatDate(item.startTime)} · {formatTime(item.startTime)}–
                  {formatTime(item.endTime)}
                </p>
                <p className="restis__where">
                  {item.iceRinkName} · {item.iceSurfaceName}
                </p>
              </div>

              <button
                type="button"
                className="restis__button"
                aria-label={`Se ${item.iceRinkName} ${formatDate(item.startTime)} i isvarselet`}
                onClick={() => onShow(item.iceRinkId, item.startTime.slice(0, 10))}
              >
                Se i isvarselet
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
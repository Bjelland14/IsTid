import { useState, type SyntheticEvent } from "react";
import type { IceNotification } from "../types";

const API_URL = "http://localhost:5072";

function formatDateTime(isoString: string) {
  return new Date(isoString).toLocaleString("nb-NO", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MyNotifications() {
  const [email, setEmail] = useState("");
  const [notifications, setNotifications] = useState<IceNotification[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/notifications?email=${encodeURIComponent(email)}`
      );

      if (!response.ok) {
        throw new Error();
      }

      setNotifications(await response.json());
    } catch {
      setNotifications(null);
      setError("Kunne ikke hente varslene.");
    }
  }

  return (
    <section id="varsler" className="notifications" aria-labelledby="notifications-heading">
      <h2 id="notifications-heading">Mine varsler</h2>
      <p className="notifications__intro">
        Har du trykket «Varsle meg» på en opptatt tid? Skriv inn e-posten din for å se om
        den har blitt ledig.
      </p>

      <form className="notifications__form" onSubmit={handleSubmit}>
        <div className="notifications__field">
          <label htmlFor="notifications-email">Din e-post</label>
          <input
            id="notifications-email"
            type="email"
            required
            autoComplete="email"
            placeholder="navn@eksempel.no"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <button type="submit" className="notifications__submit">
          Vis varsler
        </button>
      </form>

      {error && <p role="alert" className="error">{error}</p>}

      {notifications && notifications.length === 0 && (
        <p className="notifications__empty">
          Ingen varsler ennå. Vi sier fra når en tid du venter på blir ledig.
        </p>
      )}

      {notifications && notifications.length > 0 && (
        <ul className="notifications__list">
          {notifications.map((notification) => (
            <li key={notification.id} className="notifications__item">
              <span className="notifications__message">{notification.message}</span>
              <span className="notifications__time">
                {formatDateTime(notification.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
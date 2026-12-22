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
      <h2 id="notifications-heading">🔔 Mine varsler</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="notifications-email">Din e-post</label>
        <div className="watch__row">
          <input
            id="notifications-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button type="submit">Vis varsler</button>
        </div>
      </form>

      {error && <p role="alert" className="error">{error}</p>}

      {notifications && notifications.length === 0 && <p>Ingen varsler ennå.</p>}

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
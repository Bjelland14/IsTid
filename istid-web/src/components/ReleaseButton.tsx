import { useState } from "react";

const API_URL = "http://localhost:5072";

type ReleaseButtonProps = {
  bookingId: number;
  onReleased: () => void;
};

export function ReleaseButton({ bookingId, onReleased }: ReleaseButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function release() {
    setError(null);

    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}/release`, {
        method: "POST",
      });

      if (!response.ok) {
        const message = await response.json().catch(() => null);
        throw new Error(typeof message === "string" ? message : "Noe gikk galt.");
      }

      onReleased();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Noe gikk galt.");
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <div className="release__confirm" role="group" aria-label="Bekreft frigiving">
        <span>Frigi tiden så andre kan bruke den?</span>
        <button type="button" className="release__yes" onClick={release}>
          Ja, frigi
        </button>
        <button type="button" className="release__no" onClick={() => setConfirming(false)}>
          Avbryt
        </button>
      </div>
    );
  }

  return (
    <>
      <button type="button" className="release__button" onClick={() => setConfirming(true)}>
        Frigi
      </button>
      {error && <p role="alert" className="error release__error">{error}</p>}
    </>
  );
}
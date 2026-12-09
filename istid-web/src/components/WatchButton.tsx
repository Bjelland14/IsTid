import { useState, type SyntheticEvent } from "react";

const API_URL = "http://localhost:5072";

type WatchButtonProps = {
  iceSurfaceId: number;
  start: string;
  end: string;
};

type Status = "idle" | "sending" | "done" | "error";

export function WatchButton({ iceSurfaceId, start, end }: WatchButtonProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const inputId = `watch-${iceSurfaceId}-${start}`;

 async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");

    try {
      const response = await fetch(`${API_URL}/watches`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ iceSurfaceId, startTime: start, endTime: end, email }),
      });

      if (!response.ok) {
        // Backend sender feilmeldingen som en JSON-tekst
        const message = await response.json().catch(() => null);
        throw new Error(typeof message === "string" ? message : "Noe gikk galt.");
      }

      setStatus("done");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Noe gikk galt.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <p className="watch__done" role="status">
        ✓ Du får beskjed hvis tiden blir ledig.
      </p>
    );
  }

  if (!open) {
    return (
      <button type="button" className="watch__button" onClick={() => setOpen(true)}>
        🔔 Varsle meg
      </button>
    );
  }

  return (
    <form className="watch__form" onSubmit={handleSubmit}>
      <label htmlFor={inputId}>Din e-post</label>
      <div className="watch__row">
        <input
          id={inputId}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sender …" : "Varsle meg"}
        </button>
        <button type="button" onClick={() => setOpen(false)}>
          Avbryt
        </button>
      </div>
      {status === "error" && (
        <p role="alert" className="error">{errorMessage}</p>
      )}
    </form>
  );
}
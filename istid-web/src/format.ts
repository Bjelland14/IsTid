// "2026-12-05T17:00:00" → "17:00"
export function formatTime(isoString: string) {
  return isoString.slice(11, 16);
}

// Dagens dato og klokkeslett i samme format som API-et: "2026-12-22T15:46:00"
export function localIsoNow() {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");

  return (
    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}` +
    `T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  );
}

// "2026-12-13T19:00:00" → "søndag 13. desember"
export function formatDate(isoString: string) {
  return new Date(isoString).toLocaleDateString("nb-NO", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
type IconKind = "hockey" | "public" | "figure" | "restis";

type ActivityIconProps = {
  kind: IconKind;
};

export function ActivityIcon({ kind }: ActivityIconProps) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {kind === "hockey" && (
        <>
          {/* Kølle og puck */}
          <path d="M5 3l7 14h6" />
          <ellipse cx="18" cy="19.5" rx="3" ry="1.5" />
        </>
      )}

      {kind === "public" && (
        <>
          {/* Skøyte */}
          <path d="M4 16h13a3 3 0 0 0 3-3V7h-6l-2 4H6a2 2 0 0 0-2 2z" />
          <line x1="3" y1="20" x2="21" y2="20" />
        </>
      )}

      {kind === "figure" && (
        <>
          {/* Glimt, for piruetter */}
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" />
        </>
      )}

      {kind === "restis" && (
        <>
          {/* Stjerne */}
          <path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8l5.5-.8z" />
        </>
      )}
    </svg>
  );
}
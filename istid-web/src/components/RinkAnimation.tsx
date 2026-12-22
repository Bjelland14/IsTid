import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

type Scene = {
  id: "hockey" | "public" | "figure";
  title: string;
  text: string;
};

const SCENES: Scene[] = [
  { id: "hockey", title: "Ishockey", text: "Trening og kamper for lagene i hallen." },
  { id: "public", title: "Publikumsskøyting", text: "Åpen is for alle, store og små." },
  { id: "figure", title: "Kunstløp", text: "Hopp, piruetter og elegante buer." },
];

// ===== Følger med på innstillingen «Reduser bevegelse» =====

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches;
}

// ===== Flytter en figur langs en bane, eller lar den stå stille =====

type MoverProps = {
  path: string;
  x: number;
  y: number;
  animate: boolean;
  dur: string;
  begin?: string;
  children: ReactNode;
};

function Mover({ path, x, y, animate, dur, begin = "0s", children }: MoverProps) {
  return (
    <g transform={animate ? undefined : `translate(${x} ${y})`}>
      {children}
      {animate && (
        <animateMotion path={path} dur={dur} begin={begin} repeatCount="indefinite" />
      )}
    </g>
  );
}

// ===== Banene figurene følger =====

const PUCK_PATH = "M120 90 L150 170 L250 125 L368 125";
const RING_PATH = "M350 125 A150 80 0 1 1 50 125 A150 80 0 1 1 350 125";
const EIGHT_PATH =
  "M200 125 C260 40 340 40 340 125 C340 210 260 210 200 125 C140 40 60 40 60 125 C60 210 140 210 200 125";

const SKATERS = [
  { x: 350, y: 125, begin: "0s", color: "#e5484d" },
  { x: 275, y: 194, begin: "-1.7s", color: "#1a5fb4" },
  { x: 125, y: 194, begin: "-3.3s", color: "#1e7d34" },
  { x: 50, y: 125, begin: "-5s", color: "#7b3fb8" },
  { x: 125, y: 56, begin: "-6.7s", color: "#c2410c" },
  { x: 275, y: 56, begin: "-8.3s", color: "#0b1f33" },
];

export function RinkAnimation() {
  const reducedMotion = useSyncExternalStore(subscribe, getReducedMotion, () => false);
  const [paused, setPaused] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);

  const animate = !paused && !reducedMotion;
  const scene = SCENES[sceneIndex];

  // Bytt scene hvert 6. sekund, bare når animasjonen spiller
  useEffect(() => {
    if (!animate) {
      return;
    }

    const timer = setInterval(() => {
      setSceneIndex((index) => (index + 1) % SCENES.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [animate]);

  return (
    <figure className="rink-anim">
      <svg
        className="rink-anim__svg"
        viewBox="0 0 400 250"
        role="img"
        aria-label="Animasjon av en isflate sett ovenfra. Viser ishockey, publikumsskøyting og kunstløp etter tur."
      >
        {/* Selve isflaten */}
        <rect x="10" y="10" width="380" height="230" rx="60" fill="#e8f3fb" stroke="#b9cbdc" strokeWidth="3" />
        <line x1="200" y1="10" x2="200" y2="240" stroke="#e5484d" strokeWidth="3" />
        <line x1="140" y1="10" x2="140" y2="240" stroke="#7cc4ff" strokeWidth="3" />
        <line x1="260" y1="10" x2="260" y2="240" stroke="#7cc4ff" strokeWidth="3" />
        <circle cx="200" cy="125" r="30" fill="none" stroke="#7cc4ff" strokeWidth="3" />

        {/* Ishockey */}
        {scene.id === "hockey" && (
          <g>
            <rect x="22" y="113" width="12" height="24" fill="none" stroke="#0b1f33" strokeWidth="2" />
            <rect x="366" y="113" width="12" height="24" fill="none" stroke="#0b1f33" strokeWidth="2" />
            <circle cx="120" cy="90" r="9" fill="#e5484d" stroke="#ffffff" strokeWidth="2" />
            <circle cx="150" cy="170" r="9" fill="#e5484d" stroke="#ffffff" strokeWidth="2" />
            <circle cx="250" cy="80" r="9" fill="#1a5fb4" stroke="#ffffff" strokeWidth="2" />
            <circle cx="290" cy="165" r="9" fill="#1a5fb4" stroke="#ffffff" strokeWidth="2" />
            <Mover path={PUCK_PATH} x={250} y={125} animate={animate} dur="3s">
              <circle r="4" fill="#0b1f33" />
            </Mover>
          </g>
        )}

        {/* Publikumsskøyting */}
        {scene.id === "public" && (
          <g>
            {SKATERS.map((skater) => (
              <Mover
                key={skater.begin}
                path={RING_PATH}
                x={skater.x}
                y={skater.y}
                animate={animate}
                dur="10s"
                begin={skater.begin}
              >
                <circle r="7" fill={skater.color} stroke="#ffffff" strokeWidth="2" />
              </Mover>
            ))}
          </g>
        )}

        {/* Kunstløp */}
        {scene.id === "figure" && (
          <g>
            <path d={EIGHT_PATH} fill="none" stroke="#c9b3e6" strokeWidth="2" strokeDasharray="4 6" />
            <Mover path={EIGHT_PATH} x={340} y={125} animate={animate} dur="6s">
              <circle r="8" fill="#7b3fb8" stroke="#ffffff" strokeWidth="2" />
            </Mover>
          </g>
        )}
      </svg>

      <figcaption className="rink-anim__caption">
        <div>
          <p className="rink-anim__title">{scene.title}</p>
          <p className="rink-anim__text">{scene.text}</p>
        </div>

        <div className="rink-anim__controls">
          {SCENES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={index === sceneIndex}
              onClick={() => setSceneIndex(index)}
            >
              {item.title}
            </button>
          ))}

          {!reducedMotion && (
            <button type="button" onClick={() => setPaused((value) => !value)}>
              {paused ? "▶ Spill av" : "❚❚ Pause"}
            </button>
          )}
        </div>

        {reducedMotion && (
          <p className="rink-anim__note">
            Animasjonen står stille fordi enheten din ber om mindre bevegelse.
          </p>
        )}
      </figcaption>
    </figure>
  );
}
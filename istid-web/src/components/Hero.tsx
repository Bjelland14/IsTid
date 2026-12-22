import { RinkAnimation } from "./RinkAnimation";

export function Hero() {
    return (
        <section className="hero" aria-labelledby="hero-title">
            {/* Banestreker i bakgrunnen, bare pynt */}
            <svg
                className="hero__rink"
                viewBox="0 0 1200 520"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
                strokeWidth="4"
                aria-hidden="true"
            >
                <rect x="40" y="40" width="1120" height="440" rx="200" stroke="#ffffff" />
                <line x1="600" y1="40" x2="600" y2="480" stroke="#e5484d" />
                <line x1="420" y1="40" x2="420" y2="480" stroke="#7cc4ff" />
                <line x1="780" y1="40" x2="780" y2="480" stroke="#7cc4ff" />
                <circle cx="600" cy="260" r="80" stroke="#7cc4ff" />
                <circle cx="230" cy="160" r="60" stroke="#e5484d" />
                <circle cx="230" cy="360" r="60" stroke="#e5484d" />
                <circle cx="970" cy="160" r="60" stroke="#e5484d" />
                <circle cx="970" cy="360" r="60" stroke="#e5484d" />
            </svg>

            <div className="hero__inner">
                <div className="hero__text">
                    <p className="hero__kicker">Ishockey · Publikumsskøyting · Kunstløp</p>
                    <h1 id="hero-title">Er isen ledig?</h1>
                    <p className="hero__lead">
                        Se ledig istid i alle hallene på to sekunder, uten å logge inn.
                        Spond tar seg av laget. IsTid tar seg av isen.
                    </p>
                    <div className="hero__actions">
                        <a href="#isvarsel" className="button button--light">Se isvarselet</a>
                        <a href="#restis" className="button button--outline">Finn Restis</a>
                    </div>
                </div>

                <RinkAnimation />
            </div>
        </section>
    );
}
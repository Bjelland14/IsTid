export function Header() {
  return (
    <header className="header">
      <nav className="header__nav" aria-label="Hovedmeny">
        <a href="#" className="header__logo">
          <svg width="34" height="34" viewBox="0 0 34 34" fill="none" strokeWidth="2" aria-hidden="true">
            <rect x="2" y="7" width="30" height="20" rx="10" stroke="#ffffff" />
            <line x1="17" y1="7" x2="17" y2="27" stroke="#e5484d" />
            <circle cx="17" cy="17" r="4" stroke="#7cc4ff" />
          </svg>
          <span>IsTid</span>
        </a>

        <div className="header__links">
          <a href="#isvarsel">Isvarsel</a>
          <a href="#restis">Restis</a>
          <a href="#varsler">Mine varsler</a>
        </div>
      </nav>
    </header>
  );
}
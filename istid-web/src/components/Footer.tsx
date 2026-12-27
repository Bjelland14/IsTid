export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <span className="footer__logo">IsTid</span>

        <p className="footer__text">
          Et opplæringsprosjekt. Hallnavn og bookinger er eksempeldata.
        </p>

        <nav className="footer__links" aria-label="Bunnmeny">
          <a href="#isvarsel">Isvarsel</a>
          <a href="#restis">Restis</a>
          <a href="#varsler">Mine varsler</a>
        </nav>
      </div>
    </footer>
  );
}
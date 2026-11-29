import { useEffect, useState } from 'react';
import { BrandMark } from './GoalIcon.jsx';

const NAV_ITEMS = [
  { href: '#explore', label: 'Explore' },
  { href: '#simulator', label: 'Simulator' },
  { href: '#goals', label: 'Goals' },
  { href: '#methodology', label: 'Methodology' },
];

export function Header({ onOpenAppearance, appearanceOpen, onResetAll, appearanceButtonRef }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container header-inner">
        <a href="#top" className="brand-link" aria-label="TIMELEAK home">
          <BrandMark size={28} />
          <span className="brand-wordmark">TIMELEAK</span>
        </a>

        <nav className="nav-desktop" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className="nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            ref={appearanceButtonRef}
            type="button"
            className="btn btn-sm"
            onClick={onOpenAppearance}
            aria-expanded={appearanceOpen}
            aria-controls="appearance-panel"
          >
            Appearance
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm header-reset-desktop"
            onClick={onResetAll}
            title="Reset all inputs to defaults"
          >
            Reset
          </button>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              {mobileMenuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav className="mobile-nav-panel" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ justifyContent: 'flex-start' }}
            onClick={() => {
              onResetAll();
              setMobileMenuOpen(false);
            }}
          >
            Reset all defaults
          </button>
        </nav>
      )}
    </header>
  );
}

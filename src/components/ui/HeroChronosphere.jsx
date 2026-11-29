import { useEffect, useRef, useState } from 'react';

export function HeroChronosphere() {
  const frameRef = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setInView(entry.isIntersecting));
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="top" className="hero-section">
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">THE TIME OBSERVATORY</span>
          <h1 className="hero-title">
            Time is yours.
            <span className="hero-title-accent">Make it visible.</span>
          </h1>
          <p className="hero-subtitle">
            Explore your digital habits and imagine what small changes could create.
          </p>
          <div className="hero-actions">
            <a href="#explore" className="btn btn-primary">
              Explore my time
            </a>
            <a href="#methodology" className="btn btn-ghost">
              How it works <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div
            ref={frameRef}
            className={`chronosphere-frame ${inView ? '' : 'tl-chronosphere-paused'}`}
            aria-hidden="true"
          >
            <svg
              className="chronosphere-svg"
              viewBox="0 0 840 660"
              width="840"
              height="660"
              fill="none"
            >
              <defs>
                <radialGradient id="tl-halo">
                  <stop stopColor="var(--signal)" stopOpacity="0.18" />
                  <stop offset="0.58" stopColor="var(--signal)" stopOpacity="0.06" />
                  <stop offset="1" stopColor="var(--bg)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="tl-sphere" cx="32%" cy="23%" r="83%">
                  <stop stopColor="var(--surface-raised)" />
                  <stop offset="0.5" stopColor="var(--surface)" />
                  <stop offset="1" stopColor="var(--bg)" />
                </radialGradient>
                <linearGradient id="tl-rim" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="var(--signal)" stopOpacity="0.85" />
                  <stop offset="0.45" stopColor="var(--border-strong)" />
                  <stop offset="1" stopColor="var(--signal)" stopOpacity="0.65" />
                </linearGradient>
                <clipPath id="tl-disc">
                  <circle cx="420" cy="330" r="204" />
                </clipPath>
              </defs>

              <ellipse cx="420" cy="330" rx="390" ry="305" fill="url(#tl-halo)" />

              {/* Orbital rings (slow animated group) */}
              <g className="tl-orbit-group">
                <ellipse
                  cx="420"
                  cy="330"
                  rx="345"
                  ry="116"
                  transform="rotate(-27 420 330)"
                  stroke="var(--border-strong)"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                />
                <ellipse
                  cx="420"
                  cy="330"
                  rx="305"
                  ry="171"
                  transform="rotate(32 420 330)"
                  stroke="var(--border-strong)"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
                <circle cx="164" cy="460" r="4" fill="var(--signal)" opacity="0.8" />
                <circle cx="716" cy="210" r="4" fill="var(--signal)" opacity="0.85" />
              </g>

              <g className="tl-orbit-group-reverse">
                <ellipse
                  cx="420"
                  cy="330"
                  rx="360"
                  ry="210"
                  transform="rotate(-12 420 330)"
                  stroke="var(--border)"
                  strokeOpacity="0.6"
                  strokeWidth="1"
                />
                <circle
                  cx="420"
                  cy="330"
                  r="226"
                  stroke="var(--border-strong)"
                  strokeOpacity="0.45"
                  strokeDasharray="3 10"
                />
                <circle cx="570" cy="128" r="3.5" fill="var(--signal)" opacity="0.7" />
                <circle cx="248" cy="153" r="3.5" fill="var(--comparison)" opacity="0.7" />
              </g>

              {/* Instrument Sphere */}
              <circle
                cx="420"
                cy="330"
                r="209"
                fill="var(--bg)"
                stroke="url(#tl-rim)"
                strokeWidth="2.4"
              />
              <circle cx="420" cy="330" r="201" fill="url(#tl-sphere)" />

              {/* Latitude/Longitude wireframe inside disc */}
              <g clipPath="url(#tl-disc)" opacity="0.22" stroke="var(--text-muted)">
                <ellipse cx="420" cy="240" rx="204" ry="44" transform="rotate(-18 420 330)" />
                <ellipse cx="420" cy="330" rx="204" ry="82" transform="rotate(-18 420 330)" />
                <ellipse cx="420" cy="420" rx="204" ry="44" transform="rotate(-18 420 330)" />
                <ellipse cx="420" cy="330" rx="60" ry="202" transform="rotate(24 420 330)" />
                <ellipse cx="420" cy="330" rx="126" ry="202" transform="rotate(24 420 330)" />
              </g>

              {/* Instrument Ticks */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const x1 = 420 + Math.sin(angle) * 172;
                const y1 = 330 - Math.cos(angle) * 172;
                const x2 = 420 + Math.sin(angle) * 186;
                const y2 = 330 - Math.cos(angle) * 186;
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="var(--text-muted)"
                    strokeWidth="2"
                    strokeOpacity="0.65"
                  />
                );
              })}

              <circle
                cx="420"
                cy="330"
                r="154"
                stroke="var(--border-strong)"
                strokeOpacity="0.45"
              />
              {/* Signal arc representing 25% of awake day */}
              <circle
                cx="420"
                cy="330"
                r="140"
                stroke="var(--signal)"
                strokeWidth="3.5"
                strokeDasharray="220 660"
                transform="rotate(-90 420 330)"
                strokeLinecap="round"
              />

              {/* Dial hands */}
              <path
                d="M420 330 L420 218 M420 330 L500 370"
                stroke="var(--text)"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M420 330 L486 252"
                stroke="var(--signal)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle
                cx="420"
                cy="330"
                r="9"
                fill="var(--signal)"
                stroke="var(--bg)"
                strokeWidth="3"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

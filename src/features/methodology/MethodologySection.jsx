const ASSUMPTIONS = [
  {
    title: '7-day week & 365/7 annual arithmetic',
    body: 'Weekly minutes equal daily minutes × active days per week. Annual minutes use (daily × active days × 365) ÷ 7, which equals daily × 365 when 7 days are selected. Average month equals annual ÷ 12.',
  },
  {
    title: 'Constant-rate projections, not predictions',
    body: 'All multi-year figures and charts assume your chosen daily estimate stays constant. Real digital habits fluctuate with seasons, work, and life changes.',
  },
  {
    title: 'Screen time is not automatically waste',
    body: 'Screens support work, education, accessibility, creative expression, connection, and rest. You choose which discretionary screen time to explore — zero reduction is always valid.',
  },
  {
    title: 'No automatic device measurement',
    body: 'TIMELEAK does not connect to your phone, OS screen-time APIs, or any account. Every number is an estimate you enter yourself, and all calculations run locally in your browser with zero tracking or network calls.',
  },
];

export function MethodologySection() {
  return (
    <section id="methodology" className="page-section" aria-labelledby="methodology-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-kicker">04 / METHODOLOGY & PRIVACY</span>
            <h2 id="methodology-heading" className="section-title">
              Transparent math, local-only privacy
            </h2>
          </div>
          <span className="badge badge-signal">Zero tracking · Client-side only</span>
        </div>

        <div className="grid-12">
          {ASSUMPTIONS.map((item) => (
            <details key={item.title} className="panel span-md-4 span-lg-6" open>
              <summary
                style={{
                  cursor: 'pointer',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  fontSize: '1.05rem',
                  listStylePosition: 'outside',
                }}
              >
                {item.title}
              </summary>
              <p style={{ margin: '10px 0 0', color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
                {item.body}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

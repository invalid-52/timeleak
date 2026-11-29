import { formatDays, formatHours } from '../../lib/format.js';

export function TimeCascade({ metrics, horizonLabel, locale }) {
  const items = [
    {
      id: 'weekly',
      label: 'Per week',
      hours: formatHours(metrics.weeklyMinutes, { locale, maximumFractionDigits: 1 }),
      days: formatDays(metrics.weeklyMinutes / 1440, { locale, maximumFractionDigits: 2 }),
      note: `${metrics.activeDays} active days`,
    },
    {
      id: 'month',
      label: 'Average month',
      hours: formatHours(metrics.averageMonthMinutes, { locale, maximumFractionDigits: 1 }),
      days: formatDays(metrics.averageMonthMinutes / 1440, { locale, maximumFractionDigits: 1 }),
      note: 'Annual ÷ 12',
    },
    {
      id: 'annual',
      label: 'Per year',
      hours: formatHours(metrics.annualMinutes, { locale, maximumFractionDigits: 0 }),
      days: formatDays(metrics.fullDayEquivalent, { locale, maximumFractionDigits: 1 }),
      note: '365/7 model',
      highlight: true,
    },
    {
      id: 'horizon',
      label: `Over ${horizonLabel}`,
      hours: formatHours(metrics.horizonMinutes, { locale, maximumFractionDigits: 0 }),
      days: formatDays(metrics.horizonDayEquivalent, { locale, maximumFractionDigits: 1 }),
      note: 'Constant-rate projection',
    },
  ];

  return (
    <div className="panel" aria-labelledby="cascade-title">
      <div className="panel-header">
        <div>
          <h3 id="cascade-title" className="panel-title">
            Time Cascade
          </h3>
          <p className="panel-subtitle">
            Cumulative hours and equivalent 24-hour days at your current estimate.{' '}
            <a href="#methodology" style={{ color: 'var(--signal)' }}>
              Assumptions
            </a>
          </p>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: 'var(--space-3)',
        }}
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="panel-raised"
            style={{
              borderColor: item.highlight
                ? 'color-mix(in srgb, var(--signal) 45%, var(--border))'
                : 'var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <span
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              {item.label}
            </span>
            <div
              className="tabular"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.35rem, 2.4vw, 1.85rem)',
                fontWeight: 700,
                color: item.highlight ? 'var(--signal)' : 'var(--text)',
              }}
            >
              {item.hours}{' '}
              <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                h
              </span>
            </div>
            <div className="tabular" style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              {item.days} equiv. 24h days
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {item.note}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

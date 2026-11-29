import { formatDuration, formatPercent } from '../../lib/format.js';
import { sumCategoryMinutes } from '../../lib/calculations.js';

const PATTERNS = ['solid', 'striped', 'dotted', 'cross', 'solid', 'striped'];

export function ActivitySpectrum({ categories, unitFormat, locale }) {
  const totalMinutes = sumCategoryMinutes(categories);
  const nonZero = categories.filter((c) => c.minutes > 0);

  return (
    <div className="panel" aria-labelledby="spectrum-title">
      <div className="panel-header">
        <div>
          <h3 id="spectrum-title" className="panel-title">
            Activity Spectrum
          </h3>
          <p className="panel-subtitle">
            Composition of your discretionary screen time by category.
          </p>
        </div>
        <span className="badge tabular">
          Total: {formatDuration(totalMinutes, { unitFormat, locale })} / day
        </span>
      </div>

      {nonZero.length === 0 ? (
        <div
          className="panel-raised"
          style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-muted)' }}
        >
          Add an activity to see your breakdown
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div
            role="img"
            aria-label={`Activity spectrum: ${nonZero
              .map((c) => `${c.name} ${formatDuration(c.minutes, { unitFormat, locale })}`)
              .join(', ')}`}
            style={{
              display: 'flex',
              height: 28,
              borderRadius: 'var(--radius-pill)',
              overflow: 'hidden',
              border: '1px solid var(--border)',
              background: 'var(--chart-track)',
            }}
          >
            {nonZero.map((cat, idx) => {
              const pct = totalMinutes > 0 ? (cat.minutes / totalMinutes) * 100 : 0;
              const pattern = PATTERNS[idx % PATTERNS.length];
              return (
                <div
                  key={cat.id}
                  title={`${cat.name}: ${formatDuration(cat.minutes, {
                    unitFormat,
                    locale,
                  })} (${formatPercent(pct, { locale })})`}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: cat.color || 'var(--chart-1)',
                    backgroundImage:
                      pattern === 'striped'
                        ? 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(0,0,0,0.22) 4px, rgba(0,0,0,0.22) 8px)'
                        : pattern === 'dotted'
                          ? 'radial-gradient(rgba(0,0,0,0.28) 1.5px, transparent 1.5px)'
                          : undefined,
                    backgroundSize: pattern === 'dotted' ? '6px 6px' : undefined,
                    borderRight: idx < nonZero.length - 1 ? '2px solid var(--bg)' : 'none',
                  }}
                />
              );
            })}
          </div>

          <ul className="legend-list">
            {nonZero.map((cat) => {
              const pct = totalMinutes > 0 ? (cat.minutes / totalMinutes) * 100 : 0;
              return (
                <li key={cat.id} className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ background: cat.color || 'var(--chart-1)' }}
                  />
                  <span>{cat.name}:</span>
                  <strong className="tabular">
                    {formatDuration(cat.minutes, { unitFormat, locale })}
                  </strong>
                  <span className="tabular" style={{ color: 'var(--text-muted)' }}>
                    ({formatPercent(pct, { locale })})
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

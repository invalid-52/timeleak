import { useMemo, useState } from 'react';
import { formatDays, formatHours } from '../../lib/format.js';

export function CalendarMosaic({ metrics, locale }) {
  const [view, setView] = useState('year'); // 'year' | 'month' | 'week'

  const { totalCells, filledUnits, fullCells, partialFraction, label } = useMemo(() => {
    if (view === 'week') {
      const units = metrics.weeklyMinutes / 1440;
      const full = Math.floor(units);
      return {
        totalCells: 7,
        filledUnits: units,
        fullCells: full,
        partialFraction: units - full,
        label: '7-day week (24h-day equivalents)',
      };
    }
    if (view === 'month') {
      const units = metrics.averageMonthMinutes / 1440;
      const full = Math.floor(units);
      return {
        totalCells: 31,
        filledUnits: units,
        fullCells: full,
        partialFraction: units - full,
        label: 'average month on a 31-cell grid (24h-day equivalents)',
      };
    }
    const units = metrics.fullDayEquivalent;
    const full = Math.floor(units);
    return {
      totalCells: 365,
      filledUnits: units,
      fullCells: full,
      partialFraction: units - full,
      label: '365-day year (24h-day equivalents)',
    };
  }, [metrics, view]);

  const cells = useMemo(() => {
    return Array.from({ length: totalCells }, (_, idx) => {
      if (idx < fullCells) return 1;
      if (idx === fullCells && partialFraction > 0.005) return partialFraction;
      return 0;
    });
  }, [totalCells, fullCells, partialFraction]);

  const gridClass =
    view === 'week'
      ? 'mosaic-grid-week'
      : view === 'month'
        ? 'mosaic-grid-month'
        : 'mosaic-grid-year';

  return (
    <div className="panel" aria-labelledby="mosaic-title">
      <div className="panel-header">
        <div>
          <h3 id="mosaic-title" className="panel-title">
            Calendar Mosaic
          </h3>
          <p className="panel-subtitle">
            Illustrative equivalent 24-hour units — not observed daily history or calendar tracking.
          </p>
        </div>

        <div className="segmented" role="group" aria-label="Mosaic view">
          {[
            { id: 'week', label: 'Week' },
            { id: 'month', label: 'Month' },
            { id: 'year', label: 'Year (365)' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className="segmented-btn"
              aria-pressed={view === opt.id}
              onClick={() => setView(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="panel-raised"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <div>
          <strong className="tabular" style={{ color: 'var(--signal)', fontSize: '1.125rem' }}>
            {fullCells} full 24h days
            {partialFraction > 0.005
              ? ` + ${formatDays(partialFraction, { locale, maximumFractionDigits: 2 })} day`
              : ''}
          </strong>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            out of {totalCells} cells ({label}) ·{' '}
            {formatHours(filledUnits * 1440, { locale, maximumFractionDigits: 1 })} hours total
          </div>
        </div>

        <ul className="legend-list" aria-label="Mosaic legend">
          <li className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--signal)' }} />
            <span>Equivalent 24h day</span>
          </li>
          <li className="legend-item">
            <span
              className="legend-swatch"
              style={{
                background: 'linear-gradient(to top, var(--signal) 50%, var(--chart-track) 50%)',
              }}
            />
            <span>Partial day</span>
          </li>
          <li className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--chart-track)' }} />
            <span>Remaining capacity</span>
          </li>
        </ul>
      </div>

      <div
        className={gridClass}
        role="img"
        aria-label={`Calendar mosaic for ${label}: ${formatDays(filledUnits, {
          locale,
          maximumFractionDigits: 2,
        })} equivalent 24-hour days out of ${totalCells}.`}
      >
        {cells.map((fill, idx) => (
          <div key={idx} className="mosaic-cell">
            {fill > 0 && (
              <div
                className="mosaic-cell-fill"
                style={{
                  transform: `scaleY(${fill})`,
                  opacity: fill < 1 ? 0.85 : 1,
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

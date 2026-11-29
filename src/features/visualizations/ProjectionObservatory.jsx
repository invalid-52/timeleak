import { useMemo, useState } from 'react';
import { buildProjectionSeries } from '../../lib/calculations.js';
import { formatNumber } from '../../lib/format.js';

export function ProjectionObservatory({ comparison, horizonLabel, locale }) {
  const series = useMemo(
    () =>
      buildProjectionSeries({
        annualMinutes: comparison.baseline.annualMinutes,
        scenarioAnnualMinutes: comparison.scenario.annualMinutes,
        horizonYears: comparison.baseline.horizonYears,
        steps: 10,
      }),
    [comparison],
  );

  const [selectedIndex, setSelectedIndex] = useState(series.length - 1);
  const activePoint =
    series[Math.min(selectedIndex, series.length - 1)] || series[series.length - 1];

  const width = 640;
  const height = 240;
  const pad = { top: 20, right: 20, bottom: 34, left: 56 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const maxHours = Math.max(1, series[series.length - 1]?.baselineHours || 1);

  const toX = (idx) => pad.left + (idx / Math.max(1, series.length - 1)) * innerW;
  const toY = (hours) => pad.top + innerH - (hours / maxHours) * innerH;

  const baselineLine = series
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(p.baselineHours).toFixed(1)}`)
    .join(' ');
  const scenarioLine = series
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(p.scenarioHours).toFixed(1)}`)
    .join(' ');

  const areaPath = `${baselineLine} L${toX(series.length - 1).toFixed(1)},${toY(
    series[series.length - 1].scenarioHours,
  ).toFixed(1)} ${series
    .slice()
    .reverse()
    .map((p, revIdx) => {
      const idx = series.length - 1 - revIdx;
      return `L${toX(idx).toFixed(1)},${toY(p.scenarioHours).toFixed(1)}`;
    })
    .join(' ')} Z`;

  return (
    <div className="panel" aria-labelledby="projection-title">
      <div className="panel-header">
        <div>
          <h3 id="projection-title" className="panel-title">
            Projection Observatory
          </h3>
          <p className="panel-subtitle">
            Constant-rate cumulative hours over {horizonLabel}.{' '}
            <a href="#methodology" style={{ color: 'var(--signal)' }}>
              Methodology
            </a>
          </p>
        </div>

        <ul className="legend-list" aria-label="Projection chart legend">
          <li className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--text-muted)' }} />
            <span>Current rate</span>
          </li>
          <li className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--signal)' }} />
            <span>Scenario rate</span>
          </li>
        </ul>
      </div>

      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          style={{ width: '100%', height: 'auto', minWidth: 280 }}
          role="img"
          aria-label={`Constant-rate cumulative projection over ${horizonLabel}: current rate ${formatNumber(
            series[series.length - 1].baselineHours,
            { locale },
          )} hours, scenario ${formatNumber(series[series.length - 1].scenarioHours, {
            locale,
          })} hours.`}
        >
          {/* Horizontal gridlines */}
          {[0, 0.5, 1].map((frac) => {
            const y = pad.top + innerH - frac * innerH;
            const val = maxHours * frac;
            return (
              <g key={frac}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="var(--border)"
                  strokeDasharray="3 5"
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--text-muted)"
                  fontSize="11"
                >
                  {formatNumber(val, { locale })}h
                </text>
              </g>
            );
          })}

          {/* Shaded reallocated gap */}
          <path d={areaPath} fill="var(--signal)" fillOpacity="0.12" />

          {/* Baseline & Scenario lines */}
          <path
            d={baselineLine}
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="2.5"
            strokeDasharray="5 4"
          />
          <path d={scenarioLine} fill="none" stroke="var(--signal)" strokeWidth="3" />

          {/* Active marker */}
          <line
            x1={toX(activePoint.index)}
            y1={pad.top}
            x2={toX(activePoint.index)}
            y2={pad.top + innerH}
            stroke="var(--border-strong)"
          />
          <circle
            cx={toX(activePoint.index)}
            cy={toY(activePoint.baselineHours)}
            r="4.5"
            fill="var(--text-muted)"
          />
          <circle
            cx={toX(activePoint.index)}
            cy={toY(activePoint.scenarioHours)}
            r="5"
            fill="var(--signal)"
          />

          {/* X-axis labels */}
          <text x={pad.left} y={height - 8} fill="var(--text-muted)" fontSize="11">
            Start
          </text>
          <text
            x={width - pad.right}
            y={height - 8}
            textAnchor="end"
            fill="var(--text-muted)"
            fontSize="11"
          >
            {horizonLabel}
          </text>
        </svg>
      </div>

      <div
        className="panel-raised"
        style={{
          marginTop: 'var(--space-3)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-3)',
        }}
      >
        <div
          style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', fontSize: '0.875rem' }}
        >
          <span>
            Point:{' '}
            <strong className="tabular">
              {Math.round((activePoint.index / (series.length - 1)) * 100)}%
            </strong>{' '}
            of horizon
          </span>
          <span>
            Current:{' '}
            <strong className="tabular">
              {formatNumber(activePoint.baselineHours, { locale })} h
            </strong>
          </span>
          <span>
            Scenario:{' '}
            <strong className="tabular" style={{ color: 'var(--signal)' }}>
              {formatNumber(activePoint.scenarioHours, { locale })} h
            </strong>
          </span>
          <span>
            Reallocated:{' '}
            <strong className="tabular">
              {formatNumber(activePoint.reallocatedHours, { locale })} h
            </strong>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label htmlFor="proj-scrub" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Inspect point:
          </label>
          <input
            id="proj-scrub"
            type="range"
            min={0}
            max={series.length - 1}
            step={1}
            value={activePoint.index}
            onChange={(e) => setSelectedIndex(Number(e.target.value))}
            style={{ width: 120 }}
          />
        </div>
      </div>
    </div>
  );
}

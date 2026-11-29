import { useState } from 'react';
import { formatDuration, formatPercent } from '../../lib/format.js';

const CIRCUMFERENCE = 2 * Math.PI * 82;

export function TimeDial({ metrics, unitFormat, locale }) {
  const [ringMode, setRingMode] = useState('full24'); // 'full24' | 'awakeOnly'
  const [centerMode, setCenterMode] = useState('percent'); // 'percent' | 'hours'
  const [selectedSegment, setSelectedSegment] = useState('discretionary');

  const denominator = ringMode === 'full24' ? 1440 : Math.max(1, metrics.awakeMinutes);

  const segments =
    ringMode === 'full24'
      ? [
          {
            id: 'discretionary',
            label: 'Discretionary screen time',
            minutes: metrics.dailyMinutes,
            color: 'var(--signal)',
            note: `${formatPercent(metrics.awakeSharePercent, { locale })} of awake time`,
          },
          {
            id: 'otherAwake',
            label: 'Other awake time',
            minutes: metrics.otherAwakeMinutes,
            color: 'var(--chart-2)',
            note: 'Work, rest, offline & non-discretionary time',
          },
          {
            id: 'sleep',
            label: 'Sleep / rest window',
            minutes: metrics.sleepMinutes,
            color: 'var(--chart-sleep)',
            note: 'Contextual 24h remainder',
          },
        ]
      : [
          {
            id: 'discretionary',
            label: 'Discretionary screen time',
            minutes: metrics.dailyMinutes,
            color: 'var(--signal)',
            note: `${formatPercent(metrics.awakeSharePercent, { locale })} of awake time`,
          },
          {
            id: 'otherAwake',
            label: 'Other awake time',
            minutes: metrics.otherAwakeMinutes,
            color: 'var(--chart-2)',
            note: 'Remaining awake hours',
          },
        ];

  let cumulativeOffset = 0;
  const arcSegments = segments.map((seg) => {
    const fraction = Math.max(0, Math.min(1, seg.minutes / denominator));
    const dash = fraction * CIRCUMFERENCE;
    const offset = -cumulativeOffset;
    cumulativeOffset += dash;
    return { ...seg, dash, offset, fraction };
  });

  const activeSeg = arcSegments.find((s) => s.id === selectedSegment) || arcSegments[0];

  return (
    <div className="panel" aria-labelledby="dial-title">
      <div className="panel-header">
        <div>
          <h3 id="dial-title" className="panel-title">
            24-Hour Time Dial
          </h3>
          <p className="panel-subtitle">
            {ringMode === 'full24'
              ? 'Full 24-hour day ring (awake percentage still uses awake hours as denominator).'
              : 'Awake-hours-only ring (denominator equals your awake time estimate).'}
          </p>
        </div>

        <div className="segmented" role="group" aria-label="Time dial ring mode">
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={ringMode === 'full24'}
            onClick={() => setRingMode('full24')}
          >
            24h ring
          </button>
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={ringMode === 'awakeOnly'}
            onClick={() => setRingMode('awakeOnly')}
          >
            Awake only
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 'var(--space-5)',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 'var(--space-3)',
          }}
        >
          <div style={{ position: 'relative', width: 210, height: 210 }}>
            <svg
              viewBox="0 0 210 210"
              width="210"
              height="210"
              role="img"
              aria-label={`Time dial showing ${formatDuration(metrics.dailyMinutes, {
                unitFormat,
                locale,
              })} discretionary screen time, ${formatPercent(metrics.awakeSharePercent, {
                locale,
              })} of awake time.`}
            >
              <circle
                cx="105"
                cy="105"
                r="82"
                fill="none"
                stroke="var(--chart-track)"
                strokeWidth="22"
              />
              {arcSegments.map((seg) => (
                <circle
                  key={seg.id}
                  cx="105"
                  cy="105"
                  r="82"
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={selectedSegment === seg.id ? 25 : 21}
                  strokeDasharray={`${seg.dash} ${CIRCUMFERENCE}`}
                  strokeDashoffset={seg.offset}
                  transform="rotate(-90 105 105)"
                  style={{
                    cursor: 'pointer',
                    transition: 'stroke-width var(--motion-feedback) var(--ease-standard)',
                  }}
                  onClick={() => setSelectedSegment(seg.id)}
                />
              ))}
            </svg>
            <button
              type="button"
              onClick={() => setCenterMode((m) => (m === 'percent' ? 'hours' : 'percent'))}
              title="Toggle center display between awake percentage and hours"
              style={{
                position: 'absolute',
                inset: '34px',
                borderRadius: '50%',
                border: '1px solid transparent',
                background: 'transparent',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: 8,
              }}
            >
              <span
                className="tabular"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.75rem',
                  fontWeight: 700,
                  lineHeight: 1.1,
                }}
              >
                {centerMode === 'percent'
                  ? formatPercent(metrics.awakeSharePercent, { locale })
                  : formatDuration(metrics.dailyMinutes, { unitFormat, locale })}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                {centerMode === 'percent' ? 'of awake time' : 'selected / day'}
              </span>
            </button>
          </div>

          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setCenterMode((m) => (m === 'percent' ? 'hours' : 'percent'))}
          >
            Show {centerMode === 'percent' ? 'hours' : '% of awake'} in center
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <div className="panel-raised" style={{ padding: 'var(--space-3) var(--space-4)' }}>
            <div
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              Selected segment
            </div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{activeSeg.label}</div>
            <div
              className="tabular"
              style={{
                fontSize: '1.125rem',
                color: 'var(--signal)',
                fontWeight: 700,
                marginTop: 2,
              }}
            >
              {formatDuration(activeSeg.minutes, { unitFormat, locale })}
            </div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {activeSeg.note}
            </div>
          </div>

          <table className="data-table" aria-label="24-hour time breakdown table">
            <thead>
              <tr>
                <th>Segment</th>
                <th>Duration</th>
                <th>Ring share</th>
              </tr>
            </thead>
            <tbody>
              {arcSegments.map((seg) => (
                <tr
                  key={seg.id}
                  onClick={() => setSelectedSegment(seg.id)}
                  style={{
                    cursor: 'pointer',
                    background:
                      selectedSegment === seg.id ? 'var(--surface-raised)' : 'transparent',
                  }}
                >
                  <td>
                    <button
                      type="button"
                      onClick={() => setSelectedSegment(seg.id)}
                      style={{
                        background: 'none',
                        border: 0,
                        padding: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        textAlign: 'left',
                        fontWeight: selectedSegment === seg.id ? 600 : 400,
                      }}
                    >
                      <span className="legend-swatch" style={{ background: seg.color }} />
                      <span>{seg.label}</span>
                    </button>
                  </td>
                  <td className="tabular">{formatDuration(seg.minutes, { unitFormat, locale })}</td>
                  <td className="tabular">{formatPercent(seg.fraction * 100, { locale })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

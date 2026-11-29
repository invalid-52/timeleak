import { formatDuration, formatHours } from '../../lib/format.js';
import { calculateTimeMetrics } from '../../lib/calculations.js';

const PRESETS = [0, 15, 30, 45, 60];

export function SimulatorLab({
  state,
  comparison,
  horizonLabel,
  onChangeReduction,
  onChangeScenarioName,
  onSaveScenario,
  onLoadScenario,
  onRemoveScenario,
}) {
  const { unitFormat, locale } = state.appearance;
  const baselineDaily = comparison.baseline.dailyMinutes;
  const isZeroBaseline = baselineDaily === 0;

  const baselineBarPct = 100;
  const scenarioBarPct =
    baselineDaily > 0 ? (comparison.scenario.dailyMinutes / baselineDaily) * 100 : 0;

  return (
    <section id="simulator" className="page-section" aria-labelledby="simulator-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-kicker">02 / THE WHAT-IF LAB</span>
            <h2 id="simulator-heading" className="section-title">
              Imagine a small shift, on your terms
            </h2>
          </div>
          <span className="badge">Arithmetic only · Not a prediction</span>
        </div>

        <div className="grid-12">
          <div className="panel span-md-8 span-lg-7">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">
                  What if you changed {PRESETS.slice(1).join(', ')} minutes on your selected days?
                </h3>
                <p className="panel-subtitle">
                  Keeping your current routine is always a valid choice.
                </p>
              </div>
            </div>

            {isZeroBaseline ? (
              <div
                className="panel-raised"
                style={{ padding: 'var(--space-5)', textAlign: 'center' }}
              >
                <p style={{ margin: 0, fontWeight: 600 }}>Baseline screen time is 0h 00m</p>
                <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  With 0 minutes selected, there is nothing to reallocate. Adjust your daily
                  estimate above if you want to explore a scenario.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {/* Presets including Keep current routine */}
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}
                  role="group"
                  aria-label="What-if reduction presets"
                >
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      comparison.reductionMinutes === 0 ? 'btn-primary' : ''
                    }`}
                    aria-pressed={comparison.reductionMinutes === 0}
                    onClick={() => onChangeReduction(0)}
                  >
                    Keep current routine (0m)
                  </button>
                  {PRESETS.slice(1).map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      className={`btn btn-sm ${
                        comparison.reductionMinutes === mins ? 'btn-primary' : ''
                      }`}
                      aria-pressed={comparison.reductionMinutes === mins}
                      disabled={mins > baselineDaily}
                      onClick={() => onChangeReduction(mins)}
                    >
                      -{mins}m / day
                    </button>
                  ))}
                </div>

                {/* Synchronized Reduction & Target sliders/inputs */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                    gap: 'var(--space-4)',
                  }}
                >
                  <div className="field-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <label htmlFor="reduction-slider" className="field-label">
                        Daily change (minutes)
                      </label>
                      <strong className="tabular" style={{ color: 'var(--signal)' }}>
                        -{formatDuration(comparison.reductionMinutes, { unitFormat, locale })}
                      </strong>
                    </div>
                    <input
                      id="reduction-slider"
                      type="range"
                      className="range-slider"
                      min={0}
                      max={baselineDaily}
                      step={1}
                      value={comparison.reductionMinutes}
                      onChange={(e) => onChangeReduction(Number(e.target.value))}
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="target-daily-input" className="field-label">
                      Target daily screen time (minutes)
                    </label>
                    <input
                      id="target-daily-input"
                      type="number"
                      className="input-control tabular"
                      min={0}
                      max={baselineDaily}
                      step={1}
                      value={comparison.scenario.dailyMinutes}
                      onChange={(e) => {
                        const target = Math.max(
                          0,
                          Math.min(baselineDaily, Math.round(Number(e.target.value) || 0)),
                        );
                        onChangeReduction(baselineDaily - target);
                      }}
                    />
                  </div>
                </div>

                {/* Side-by-side comparison bars */}
                <div
                  className="panel-raised"
                  style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.875rem',
                        marginBottom: 6,
                      }}
                    >
                      <span>Current routine</span>
                      <strong className="tabular">
                        {formatDuration(baselineDaily, { unitFormat, locale })} / day
                      </strong>
                    </div>
                    <div
                      style={{
                        height: 12,
                        borderRadius: 'var(--radius-pill)',
                        background: 'var(--chart-track)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${baselineBarPct}%`,
                          height: '100%',
                          background: 'var(--text-muted)',
                          borderRadius: 'var(--radius-pill)',
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.875rem',
                        marginBottom: 6,
                      }}
                    >
                      <span>{state.scenarioName || 'Scenario'}</span>
                      <strong className="tabular" style={{ color: 'var(--signal)' }}>
                        {formatDuration(comparison.scenario.dailyMinutes, { unitFormat, locale })} /
                        day
                      </strong>
                    </div>
                    <div
                      style={{
                        height: 12,
                        borderRadius: 'var(--radius-pill)',
                        background: 'var(--chart-track)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${scenarioBarPct}%`,
                          height: '100%',
                          background: 'var(--signal)',
                          borderRadius: 'var(--radius-pill)',
                          transition: 'width var(--motion-selection) var(--ease-standard)',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Save & Compare up to 3 local scenarios */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 'var(--space-2)',
                    alignItems: 'flex-end',
                  }}
                >
                  <div className="field-group" style={{ flex: '1 1 200px' }}>
                    <label htmlFor="scenario-name-input" className="field-label">
                      Scenario name (optional)
                    </label>
                    <input
                      id="scenario-name-input"
                      type="text"
                      className="input-control"
                      maxLength={48}
                      value={state.scenarioName}
                      onChange={(e) => onChangeScenarioName(e.target.value)}
                      placeholder="e.g. Evening wind-down"
                    />
                  </div>
                  <button
                    type="button"
                    className="btn"
                    onClick={onSaveScenario}
                    disabled={state.savedScenarios.length >= 3}
                  >
                    Save scenario ({state.savedScenarios.length}/3)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right summary card */}
          <div
            className="panel span-md-8 span-lg-5"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 'var(--space-4)',
            }}
          >
            <div>
              <span className="section-kicker">REALLOCATED TIME</span>
              <div
                className="big-metric tabular"
                style={{ marginTop: 4 }}
                data-testid="reallocated-annual-hours"
              >
                {formatHours(comparison.reallocated.annualMinutes, {
                  locale,
                  maximumFractionDigits: 0,
                })}{' '}
                h
              </div>
              <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Potential time reallocated per year (
                {formatHours(comparison.reallocated.horizonMinutes, {
                  locale,
                  maximumFractionDigits: 0,
                })}{' '}
                h over {horizonLabel}).
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: 'var(--space-3)',
                  marginTop: 'var(--space-4)',
                }}
              >
                <div className="panel-raised">
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Per week</div>
                  <div className="tabular" style={{ fontWeight: 700, fontSize: '1.125rem' }}>
                    {formatHours(comparison.reallocated.weeklyMinutes, {
                      locale,
                      maximumFractionDigits: 1,
                    })}{' '}
                    h
                  </div>
                </div>
                <div className="panel-raised">
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Average month
                  </div>
                  <div className="tabular" style={{ fontWeight: 700, fontSize: '1.125rem' }}>
                    {formatHours(comparison.reallocated.averageMonthMinutes, {
                      locale,
                      maximumFractionDigits: 1,
                    })}{' '}
                    h
                  </div>
                </div>
              </div>
            </div>

            {state.savedScenarios.length > 0 && (
              <div>
                <div
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    marginBottom: 8,
                  }}
                >
                  Saved local comparisons
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {state.savedScenarios.map((scen) => {
                    const m = calculateTimeMetrics({
                      dailyMinutes: Math.min(baselineDaily, scen.reductionMinutes),
                      awakeMinutes: comparison.baseline.awakeMinutes,
                      activeDays: comparison.baseline.activeDays,
                      horizonYears: comparison.baseline.horizonYears,
                    });
                    return (
                      <div
                        key={scen.id}
                        className="panel-raised"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          padding: '8px 12px',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onLoadScenario(scen)}
                          style={{
                            background: 'none',
                            border: 0,
                            textAlign: 'left',
                            padding: 0,
                            flex: 1,
                          }}
                        >
                          <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{scen.name}</div>
                          <div
                            className="tabular"
                            style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
                          >
                            -{formatDuration(m.dailyMinutes, { unitFormat, locale })}/day ·{' '}
                            {formatHours(m.annualMinutes, { locale })} h/yr
                          </div>
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Remove saved scenario ${scen.name}`}
                          onClick={() => onRemoveScenario(scen.id)}
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <a href="#goals" className="btn btn-primary" style={{ width: '100%' }}>
              Explore personal goals <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import {
  MAX_AWAKE_MINUTES,
  MIN_AWAKE_MINUTES,
  MAX_HORIZON_YEARS,
  sumCategoryMinutes,
  validateIntegerRange,
} from '../../lib/calculations.js';
import { formatDuration, formatHorizonLabel } from '../../lib/format.js';
import { GOAL_ICON_OPTIONS, GoalIcon } from '../../components/ui/GoalIcon.jsx';

const CATEGORY_COLORS = [
  { id: 'var(--chart-1)', label: 'Primary signal' },
  { id: 'var(--chart-2)', label: 'Sage' },
  { id: 'var(--chart-3)', label: 'Coral' },
  { id: 'var(--chart-4)', label: 'Sky' },
  { id: 'var(--chart-5)', label: 'Amber' },
  { id: 'var(--chart-6)', label: 'Violet' },
];

export function ExploreStudio({
  state,
  age,
  targetAge,
  planningYears,
  onChangeDailyMinutes,
  onChangeAwakeMinutes,
  onChangeActiveDays,
  onChangeInputMode,
  onChangeHorizonPreset,
  onChangeCustomHorizonYears,
  onTogglePlanningHorizon,
  onChangeAge,
  onChangeTargetAge,
  onUpdateCategories,
}) {
  const { unitFormat, locale } = state.appearance;
  const [validationError, setValidationError] = useState(null);
  const [showCategories, setShowCategories] = useState(state.inputMode === 'breakdown');

  const effectiveDailyMinutes =
    state.inputMode === 'breakdown'
      ? Math.min(state.awakeMinutes, sumCategoryMinutes(state.categories))
      : state.dailyMinutes;

  const hoursPart = Math.floor(effectiveDailyMinutes / 60);
  const minsPart = effectiveDailyMinutes % 60;

  const handleHoursInput = (raw) => {
    const maxHours = Math.floor(state.awakeMinutes / 60);
    const res = validateIntegerRange(raw, { min: 0, max: maxHours, label: 'Hours' });
    if (!res.ok) {
      setValidationError(res.error);
      return;
    }
    const nextTotal = res.value * 60 + minsPart;
    if (nextTotal > state.awakeMinutes) {
      setValidationError(
        `Total screen time cannot exceed awake time (${formatDuration(state.awakeMinutes, {
          unitFormat,
          locale,
        })}).`,
      );
      onChangeDailyMinutes(state.awakeMinutes);
      return;
    }
    setValidationError(null);
    onChangeDailyMinutes(nextTotal);
  };

  const handleMinutesInput = (raw) => {
    const res = validateIntegerRange(raw, { min: 0, max: 59, label: 'Minutes' });
    if (!res.ok) {
      setValidationError(res.error);
      return;
    }
    const nextTotal = hoursPart * 60 + res.value;
    if (nextTotal > state.awakeMinutes) {
      setValidationError(
        `Total screen time cannot exceed awake time (${formatDuration(state.awakeMinutes, {
          unitFormat,
          locale,
        })}).`,
      );
      onChangeDailyMinutes(state.awakeMinutes);
      return;
    }
    setValidationError(null);
    onChangeDailyMinutes(nextTotal);
  };

  const handleAddCategory = () => {
    if (state.categories.length >= 12) return;
    const next = [
      ...state.categories,
      {
        id: `cat-${Date.now()}`,
        name: 'Other discretionary',
        minutes: 0,
        icon: 'custom',
        color: CATEGORY_COLORS[state.categories.length % CATEGORY_COLORS.length].id,
      },
    ];
    onUpdateCategories(next);
  };

  const handleUpdateCat = (idx, patch) => {
    const next = state.categories.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    const total = sumCategoryMinutes(next);
    if (total > state.awakeMinutes) {
      setValidationError(
        `Category sum (${formatDuration(total, {
          unitFormat,
          locale,
        })}) exceeds awake time (${formatDuration(state.awakeMinutes, { unitFormat, locale })}).`,
      );
      return;
    }
    setValidationError(null);
    onUpdateCategories(next);
  };

  const handleMoveCat = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= state.categories.length) return;
    const next = [...state.categories];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onUpdateCategories(next);
  };

  const handleRemoveCat = (idx) => {
    const next = state.categories.filter((_, i) => i !== idx);
    onUpdateCategories(next);
  };

  const horizonLabel = formatHorizonLabel(
    state.horizonPreset,
    state.customHorizonYears,
    state.planningHorizonActive,
    planningYears,
  );

  return (
    <div className="panel" aria-labelledby="explore-panel-title">
      <div className="panel-header">
        <div>
          <h3 id="explore-panel-title" className="panel-title">
            Daily discretionary screen time
          </h3>
          <p className="panel-subtitle">
            Defaults are illustrative example estimates. Adjust to match your routine.
          </p>
        </div>

        <div className="segmented" role="group" aria-label="Input mode">
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={state.inputMode === 'quick'}
            onClick={() => {
              onChangeInputMode('quick');
              setShowCategories(false);
            }}
          >
            Quick total
          </button>
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={state.inputMode === 'breakdown'}
            onClick={() => {
              onChangeInputMode('breakdown');
              setShowCategories(true);
            }}
          >
            By category
          </button>
        </div>
      </div>

      {validationError && (
        <div className="error-banner" role="alert" style={{ marginBottom: 'var(--space-4)' }}>
          {validationError}
        </div>
      )}

      {/* Primary Big Metric + Slider / Numeric Sync */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 'var(--space-3)',
          }}
        >
          <div className="big-metric tabular" data-testid="daily-screen-display">
            {formatDuration(effectiveDailyMinutes, { unitFormat, locale })}
          </div>
          <span className="badge">
            {state.inputMode === 'breakdown' ? 'Sum of categories' : 'Quick estimate'}
          </span>
        </div>

        {state.inputMode === 'quick' ? (
          <>
            <div>
              <label htmlFor="daily-screen-slider" className="sr-only">
                Daily discretionary screen time in minutes
              </label>
              <input
                id="daily-screen-slider"
                type="range"
                className="range-slider"
                min={0}
                max={state.awakeMinutes}
                step={1}
                value={state.dailyMinutes}
                onChange={(e) => {
                  setValidationError(null);
                  onChangeDailyMinutes(Number(e.target.value));
                }}
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                }}
                className="tabular"
              >
                <span>0h</span>
                <span>{formatDuration(state.awakeMinutes / 2, { unitFormat, locale })}</span>
                <span>{formatDuration(state.awakeMinutes, { unitFormat, locale })} awake</span>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 'var(--space-3)',
              }}
            >
              <div className="field-group">
                <label htmlFor="daily-hours-input" className="field-label">
                  Hours (0–{Math.floor(state.awakeMinutes / 60)})
                </label>
                <input
                  id="daily-hours-input"
                  type="number"
                  className="input-control tabular"
                  min={0}
                  max={Math.floor(state.awakeMinutes / 60)}
                  value={hoursPart}
                  onChange={(e) => handleHoursInput(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label htmlFor="daily-minutes-input" className="field-label">
                  Minutes (0–59)
                </label>
                <input
                  id="daily-minutes-input"
                  type="number"
                  className="input-control tabular"
                  min={0}
                  max={59}
                  value={minsPart}
                  onChange={(e) => handleMinutesInput(e.target.value)}
                />
              </div>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Quick total ({formatDuration(state.dailyMinutes, { unitFormat, locale })}) is
                preserved separately.
              </span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowCategories((s) => !s)}
              >
                {showCategories ? 'Hide category editor' : 'Edit categories'}
              </button>
            </div>

            {showCategories && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {state.categories.map((cat, idx) => (
                  <div
                    key={cat.id}
                    className="panel-raised category-row"
                    style={{
                      display: 'grid',
                      gap: 'var(--space-2)',
                      padding: 'var(--space-3)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 'var(--space-2)',
                        alignItems: 'center',
                      }}
                    >
                      <GoalIcon name={cat.icon} size={18} />
                      <input
                        type="text"
                        className="input-control"
                        aria-label={`Category ${idx + 1} name`}
                        value={cat.name}
                        maxLength={40}
                        style={{ flex: '1 1 140px', minWidth: 120 }}
                        onChange={(e) => handleUpdateCat(idx, { name: e.target.value })}
                      />
                      <select
                        className="select-control"
                        aria-label={`${cat.name} icon`}
                        value={cat.icon}
                        style={{ width: 'auto' }}
                        onChange={(e) => handleUpdateCat(idx, { icon: e.target.value })}
                      >
                        {GOAL_ICON_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <select
                        className="select-control"
                        aria-label={`${cat.name} color`}
                        value={cat.color}
                        style={{ width: 'auto' }}
                        onChange={(e) => handleUpdateCat(idx, { color: e.target.value })}
                      >
                        {CATEGORY_COLORS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        className="input-control tabular"
                        aria-label={`${cat.name} minutes per day`}
                        min={0}
                        max={state.awakeMinutes}
                        step={5}
                        value={cat.minutes}
                        style={{ width: 96 }}
                        onChange={(e) =>
                          handleUpdateCat(idx, {
                            minutes: Math.max(
                              0,
                              Math.min(state.awakeMinutes, Math.round(Number(e.target.value) || 0)),
                            ),
                          })
                        }
                      />
                      <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                        min/day
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Move ${cat.name} up`}
                        disabled={idx === 0}
                        onClick={() => handleMoveCat(idx, -1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Move ${cat.name} down`}
                        disabled={idx === state.categories.length - 1}
                        onClick={() => handleMoveCat(idx, 1)}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Remove ${cat.name}`}
                        onClick={() => handleRemoveCat(idx)}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={handleAddCategory}
                  disabled={state.categories.length >= 12}
                >
                  + Add activity category
                </button>
              </div>
            )}
          </div>
        )}

        <hr
          style={{ border: 0, borderTop: '1px solid var(--border)', margin: 'var(--space-2) 0' }}
        />

        {/* Awake Hours & Active Days */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 'var(--space-4)',
          }}
        >
          <div className="field-group">
            <div
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}
            >
              <label htmlFor="awake-hours-input" className="field-label">
                Awake hours / day (context only)
              </label>
              <span className="tabular" style={{ fontWeight: 600 }}>
                {formatDuration(state.awakeMinutes, { unitFormat, locale })}
              </span>
            </div>
            <input
              id="awake-hours-input"
              type="range"
              className="range-slider"
              min={MIN_AWAKE_MINUTES}
              max={MAX_AWAKE_MINUTES}
              step={30}
              value={state.awakeMinutes}
              onChange={(e) => onChangeAwakeMinutes(Number(e.target.value))}
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Sets the awake-day percentage and daily limit. Lowering it trims excess category
              minutes, starting with the last activity.
            </span>
          </div>

          <div className="field-group">
            <div
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}
            >
              <label htmlFor="active-days-slider" className="field-label">
                Active days / week
              </label>
              <span className="tabular" style={{ fontWeight: 600 }}>
                {state.activeDays} / 7 days
              </span>
            </div>
            <input
              id="active-days-slider"
              type="range"
              className="range-slider"
              min={0}
              max={7}
              step={1}
              value={state.activeDays}
              onChange={(e) => onChangeActiveDays(Number(e.target.value))}
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              0 days/week is valid; annual totals use a 365/7 average model.
            </span>
          </div>
        </div>

        {/* Projection Horizon */}
        <div className="field-group">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <span className="field-label">Projection horizon: {horizonLabel}</span>
          </div>
          <div className="segmented" role="group" aria-label="Projection horizon presets">
            {[
              { id: 'week', label: '1 week' },
              { id: 'month', label: '1 month' },
              { id: 'year', label: '1 year' },
              { id: '5years', label: '5 years' },
              { id: 'custom', label: 'Custom' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                className="segmented-btn"
                aria-pressed={!state.planningHorizonActive && state.horizonPreset === p.id}
                onClick={() => {
                  if (state.planningHorizonActive) onTogglePlanningHorizon(false);
                  onChangeHorizonPreset(p.id);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          {!state.planningHorizonActive && state.horizonPreset === 'custom' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                marginTop: 'var(--space-2)',
              }}
            >
              <label
                htmlFor="custom-horizon-years"
                className="field-label"
                style={{ whiteSpace: 'nowrap' }}
              >
                Custom years (1–{MAX_HORIZON_YEARS}):
              </label>
              <input
                id="custom-horizon-years"
                type="number"
                className="input-control tabular"
                min={1}
                max={MAX_HORIZON_YEARS}
                value={state.customHorizonYears}
                style={{ maxWidth: 110 }}
                onChange={(e) => {
                  const val = Math.max(
                    1,
                    Math.min(MAX_HORIZON_YEARS, Math.round(Number(e.target.value) || 1)),
                  );
                  onChangeCustomHorizonYears(val);
                }}
              />
            </div>
          )}

          {/* Optional Long-range Planning Horizon */}
          <div className="panel-raised" style={{ marginTop: 'var(--space-2)' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: 500,
              }}
            >
              <input
                type="checkbox"
                checked={state.planningHorizonActive}
                onChange={(e) => onTogglePlanningHorizon(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: 'var(--signal)' }}
              />
              <span>Opt in: Long-range planning horizon (age to target age)</span>
            </label>

            {state.planningHorizonActive && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: 'var(--space-3)',
                  marginTop: 'var(--space-3)',
                }}
              >
                <div className="field-group">
                  <label htmlFor="current-age-input" className="field-label">
                    Current age (not saved)
                  </label>
                  <input
                    id="current-age-input"
                    type="number"
                    className="input-control tabular"
                    min={0}
                    max={120}
                    value={age}
                    onChange={(e) =>
                      onChangeAge(Math.max(0, Math.min(120, Number(e.target.value) || 0)))
                    }
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="target-age-input" className="field-label">
                    Target planning age
                  </label>
                  <input
                    id="target-age-input"
                    type="number"
                    className="input-control tabular"
                    min={0}
                    max={120}
                    value={targetAge}
                    onChange={(e) =>
                      onChangeTargetAge(Math.max(0, Math.min(120, Number(e.target.value) || 0)))
                    }
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    fontSize: '0.875rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  Horizon:{' '}
                  <strong className="tabular" style={{ marginLeft: 6, color: 'var(--text)' }}>
                    {planningYears} years
                  </strong>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

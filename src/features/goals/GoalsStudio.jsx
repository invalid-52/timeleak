import { Modal } from '../../components/ui/Modal.jsx';
import { useState } from 'react';
import {
  MAX_GOALS,
  MAX_GOAL_NAME_LENGTH,
  MAX_GOAL_DESC_LENGTH,
  calculateGoalEquivalent,
  calculateGoalAllocations,
  MINUTES_PER_HOUR,
} from '../../lib/calculations.js';
import { formatHours, pluralize } from '../../lib/format.js';
import { GOAL_ICON_OPTIONS, GoalIcon } from '../../components/ui/GoalIcon.jsx';

export function GoalsStudio({
  state,
  comparison,
  goalAvailableMinutes,
  onChangeGoalSource,
  onChangeGoalViewMode,
  onChangeGoalAllocation,
  onAddGoal,
  onUpdateGoal,
  onRemoveGoal,
}) {
  const { locale } = state.appearance;
  const [editingGoal, setEditingGoal] = useState(null);
  const [formError, setFormError] = useState(null);

  const openNewGoal = () => {
    setFormError(null);
    setEditingGoal({
      isNew: true,
      id: `goal-${Date.now()}`,
      name: '',
      description: '',
      singularUnit: 'session',
      pluralUnit: 'sessions',
      hoursPerUnit: 2,
      icon: 'custom',
      accent: 'signal',
    });
  };

  const openEditGoal = (goal) => {
    setFormError(null);
    setEditingGoal({
      isNew: false,
      ...goal,
      hoursPerUnit: Number((goal.minutesPerUnit / MINUTES_PER_HOUR).toFixed(2)),
    });
  };

  const handleSaveGoal = (e) => {
    e.preventDefault();
    const trimmedName = editingGoal.name.trim();
    if (!trimmedName) {
      setFormError('Please enter a goal name.');
      return;
    }
    const hours = Number(editingGoal.hoursPerUnit);
    if (!Number.isFinite(hours) || hours <= 0 || hours > 10000) {
      setFormError('Estimated hours per unit must be greater than zero and at most 10,000.');
      return;
    }
    const payload = {
      id: editingGoal.id,
      name: trimmedName.slice(0, MAX_GOAL_NAME_LENGTH),
      description: (editingGoal.description || '').trim().slice(0, MAX_GOAL_DESC_LENGTH),
      singularUnit: (editingGoal.singularUnit || 'unit').trim().slice(0, 24) || 'unit',
      pluralUnit: (editingGoal.pluralUnit || 'units').trim().slice(0, 24) || 'units',
      minutesPerUnit: Math.max(1, Math.round(hours * MINUTES_PER_HOUR)),
      icon: editingGoal.icon || 'custom',
      accent: editingGoal.accent || 'signal',
    };

    if (editingGoal.isNew) {
      onAddGoal(payload);
    } else {
      onUpdateGoal(payload);
    }
    setEditingGoal(null);
  };

  const allocationResult = calculateGoalAllocations(
    goalAvailableMinutes,
    state.goals,
    state.goalAllocations,
  );

  return (
    <section id="goals" className="page-section" aria-labelledby="goals-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-kicker">03 / PERSONAL GOALS STUDIO</span>
            <h2 id="goals-heading" className="section-title">
              Make room for what matters to you
            </h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            <div className="segmented" role="group" aria-label="Time pool for goals">
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={state.goalSource === 'reallocated'}
                onClick={() => onChangeGoalSource('reallocated')}
              >
                Scenario reallocated (
                {formatHours(comparison.reallocated.annualMinutes, { locale })}h/yr)
              </button>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={state.goalSource === 'total'}
                onClick={() => onChangeGoalSource('total')}
              >
                Total selected ({formatHours(comparison.baseline.annualMinutes, { locale })}h/yr)
              </button>
            </div>

            <div className="segmented" role="group" aria-label="Goal view mode">
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={state.goalViewMode === 'equivalents'}
                onClick={() => onChangeGoalViewMode('equivalents')}
              >
                Separate illustrations
              </button>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={state.goalViewMode === 'allocation'}
                onClick={() => onChangeGoalViewMode('allocation')}
              >
                Allocate 100%
              </button>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <p className="panel-subtitle" style={{ margin: 0 }}>
              {state.goalViewMode === 'equivalents'
                ? 'Each card is an independent illustration of the same time pool — not additive, and never a quota.'
                : `Distribute your ${formatHours(goalAvailableMinutes, {
                    locale,
                  })} hours across goals without double counting (total ${
                    allocationResult.totalAllocatedPercent
                  }% allocated).`}
            </p>
            <button
              type="button"
              className="btn btn-sm"
              onClick={openNewGoal}
              disabled={state.goals.length >= MAX_GOALS}
            >
              + Add custom goal ({state.goals.length}/{MAX_GOALS})
            </button>
          </div>

          {state.goalViewMode === 'allocation' && (
            <div
              className="panel-raised"
              style={{
                marginBottom: 'var(--space-4)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: 'var(--space-3)',
              }}
            >
              <div>
                <strong>Allocated: {allocationResult.totalAllocatedPercent}%</strong>
                <span style={{ color: 'var(--text-muted)', marginLeft: 10 }}>
                  Unallocated:{' '}
                  <strong className="tabular">{allocationResult.unallocatedPercent}%</strong> (
                  {formatHours(allocationResult.unallocatedMinutes, {
                    locale,
                    maximumFractionDigits: 1,
                  })}{' '}
                  h)
                </span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: 10,
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--chart-track)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${allocationResult.totalAllocatedPercent}%`,
                    height: '100%',
                    background: 'var(--signal)',
                  }}
                />
              </div>
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))',
              gap: 'var(--space-4)',
            }}
          >
            {state.goals.map((goal) => {
              const allocItem = allocationResult.items.find((i) => i.goalId === goal.id);
              const eq =
                state.goalViewMode === 'allocation' && allocItem
                  ? allocItem
                  : calculateGoalEquivalent(goalAvailableMinutes, goal.minutesPerUnit);
              const unitLabel = pluralize(eq.wholeUnits, goal.singularUnit, goal.pluralUnit);
              const remainderHours = (eq.remainderMinutes / MINUTES_PER_HOUR).toFixed(1);

              return (
                <article
                  key={goal.id}
                  className="panel-raised"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 'var(--space-3)',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 36,
                          height: 36,
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--surface)',
                          border: '1px solid var(--border)',
                          color: 'var(--signal)',
                        }}
                      >
                        <GoalIcon name={goal.icon} size={18} />
                      </span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => openEditGoal(goal)}
                          aria-label={`Edit ${goal.name}`}
                        >
                          Edit
                        </button>
                        {state.goals.length > 1 && (
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => onRemoveGoal(goal.id)}
                            aria-label={`Remove ${goal.name}`}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>

                    <h3
                      style={{
                        margin: '12px 0 4px',
                        fontSize: '1.0625rem',
                        fontFamily: 'var(--font-display)',
                      }}
                    >
                      {goal.name}
                    </h3>
                    {goal.description && (
                      <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                        {goal.description}
                      </p>
                    )}
                  </div>

                  <div>
                    <div
                      className="tabular"
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.65rem',
                        fontWeight: 700,
                        color: 'var(--signal)',
                      }}
                    >
                      {eq.wholeUnits}{' '}
                      <span
                        style={{ fontSize: '0.9375rem', fontWeight: 500, color: 'var(--text)' }}
                      >
                        {unitLabel}
                      </span>
                    </div>
                    <div
                      className="tabular"
                      style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}
                    >
                      {remainderHours}h remainder · {(goal.minutesPerUnit / 60).toFixed(1)}h /{' '}
                      {goal.singularUnit}
                    </div>

                    {state.goalViewMode === 'allocation' && (
                      <div style={{ marginTop: 'var(--space-3)' }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.75rem',
                            color: 'var(--text-muted)',
                          }}
                        >
                          <label htmlFor={`alloc-${goal.id}`}>Allocation share</label>
                          <strong className="tabular">{allocItem?.percent ?? 0}%</strong>
                        </div>
                        <input
                          id={`alloc-${goal.id}`}
                          type="range"
                          className="range-slider"
                          min={0}
                          max={allocationResult.unallocatedPercent + allocItem.percent}
                          step={1}
                          value={allocItem?.percent ?? 0}
                          onChange={(e) => onChangeGoalAllocation(goal.id, Number(e.target.value))}
                        />
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Add / Edit Goal Modal */}
        {editingGoal && (
          <Modal labelledBy="goal-modal-title" onClose={() => setEditingGoal(null)}>
            <form onSubmit={handleSaveGoal}>
              <div className="panel-header">
                <h3 id="goal-modal-title" className="panel-title">
                  {editingGoal.isNew ? 'Add custom goal' : 'Edit goal'}
                </h3>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Close goal editor"
                  onClick={() => setEditingGoal(null)}
                >
                  ×
                </button>
              </div>

              {formError && (
                <div
                  className="error-banner"
                  role="alert"
                  style={{ marginBottom: 'var(--space-3)' }}
                >
                  {formError}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <div className="field-group">
                  <label htmlFor="goal-name" className="field-label">
                    Goal name (max {MAX_GOAL_NAME_LENGTH} chars)
                  </label>
                  <input
                    id="goal-name"
                    type="text"
                    className="input-control"
                    maxLength={MAX_GOAL_NAME_LENGTH}
                    value={editingGoal.name}
                    onChange={(e) => setEditingGoal({ ...editingGoal, name: e.target.value })}
                    required
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="goal-desc" className="field-label">
                    Short description (max {MAX_GOAL_DESC_LENGTH} chars)
                  </label>
                  <input
                    id="goal-desc"
                    type="text"
                    className="input-control"
                    maxLength={MAX_GOAL_DESC_LENGTH}
                    value={editingGoal.description}
                    onChange={(e) =>
                      setEditingGoal({ ...editingGoal, description: e.target.value })
                    }
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                    gap: 'var(--space-2)',
                  }}
                >
                  <div className="field-group">
                    <label htmlFor="goal-hours" className="field-label">
                      Hours / unit
                    </label>
                    <input
                      id="goal-hours"
                      type="number"
                      className="input-control tabular"
                      min={0.01}
                      max={10000}
                      step="any"
                      value={editingGoal.hoursPerUnit}
                      onChange={(e) =>
                        setEditingGoal({ ...editingGoal, hoursPerUnit: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="goal-singular" className="field-label">
                      Singular unit
                    </label>
                    <input
                      id="goal-singular"
                      type="text"
                      className="input-control"
                      maxLength={24}
                      value={editingGoal.singularUnit}
                      onChange={(e) =>
                        setEditingGoal({ ...editingGoal, singularUnit: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="goal-plural" className="field-label">
                      Plural unit
                    </label>
                    <input
                      id="goal-plural"
                      type="text"
                      className="input-control"
                      maxLength={24}
                      value={editingGoal.pluralUnit}
                      onChange={(e) =>
                        setEditingGoal({ ...editingGoal, pluralUnit: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="field-group">
                  <label htmlFor="goal-icon" className="field-label">
                    Icon
                  </label>
                  <select
                    id="goal-icon"
                    className="select-control"
                    value={editingGoal.icon}
                    onChange={(e) => setEditingGoal({ ...editingGoal, icon: e.target.value })}
                  >
                    {GOAL_ICON_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 'var(--space-2)',
                    marginTop: 'var(--space-2)',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setEditingGoal(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save goal
                  </button>
                </div>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </section>
  );
}

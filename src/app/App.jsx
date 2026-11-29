import { useEffect, useMemo, useRef, useState } from 'react';
import {
  fitCategories,
  calculatePlanningHorizonYears,
  calculateScenarioComparison,
  sumCategoryMinutes,
} from '../lib/calculations.js';
import { formatHorizonLabel } from '../lib/format.js';
import {
  clearStoredState,
  createDefaultState,
  DEFAULT_APPEARANCE,
  DEFAULT_GOALS,
  isStorageOptedOut,
  loadStoredState,
  saveStoredState,
  setStorageOptOut,
} from '../lib/storage.js';
import { Header } from '../components/ui/Header.jsx';
import { HeroChronosphere } from '../components/ui/HeroChronosphere.jsx';
import { ExploreStudio } from '../features/explore/ExploreStudio.jsx';
import { TimeDial } from '../features/explore/TimeDial.jsx';
import { TimeCascade } from '../features/visualizations/TimeCascade.jsx';
import { CalendarMosaic } from '../features/visualizations/CalendarMosaic.jsx';
import { ActivitySpectrum } from '../features/visualizations/ActivitySpectrum.jsx';
import { ProjectionObservatory } from '../features/visualizations/ProjectionObservatory.jsx';
import { SimulatorLab } from '../features/simulator/SimulatorLab.jsx';
import { GoalsStudio } from '../features/goals/GoalsStudio.jsx';
import { ReportExportPanel } from '../features/report/ReportExportPanel.jsx';
import { MethodologySection } from '../features/methodology/MethodologySection.jsx';
import { AppearancePanel } from '../features/settings/AppearancePanel.jsx';

function resolveHorizonYears(state, planningYears) {
  if (state.planningHorizonActive) {
    return planningYears;
  }
  switch (state.horizonPreset) {
    case 'week':
      return 7 / 365;
    case 'month':
      return 1 / 12;
    case 'year':
      return 1;
    case '5years':
      return 5;
    case 'custom':
      return state.customHorizonYears;
    default:
      return 1;
  }
}

export default function App() {
  const initial = useMemo(() => loadStoredState(), []);
  const [state, setState] = useState(initial.state);
  const [storageNotice, setStorageNotice] = useState(initial.error);
  const [noSave, setNoSave] = useState(() => isStorageOptedOut());
  const [appearanceOpen, setAppearanceOpen] = useState(false);

  // Age is kept in memory only, never persisted to localStorage by default
  const [age, setAge] = useState(25);
  const [targetAge, setTargetAge] = useState(65);

  const appearanceBtnRef = useRef(null);

  // Persist state when allowed
  useEffect(() => {
    if (!noSave) {
      if (!saveStoredState(state)) setStorageNotice('Settings could not be saved on this device.');
    }
  }, [state, noSave]);

  // Apply theme, accent, density, motion to <html>
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = () => {
      let resolved = state.appearance.theme;
      if (resolved === 'system' && typeof window !== 'undefined' && window.matchMedia) {
        resolved = window.matchMedia('(prefers-color-scheme: light)').matches
          ? 'paper'
          : 'obsidian';
      }
      root.setAttribute('data-theme', resolved === 'system' ? 'obsidian' : resolved);
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', resolved === 'paper' ? '#F5F4EE' : '#101411');
      }
    };

    applyTheme();
    root.setAttribute('data-accent', state.appearance.accent);
    root.setAttribute('data-density', state.appearance.density);
    root.setAttribute('data-motion', state.appearance.motion);

    if (state.appearance.theme === 'system' && typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: light)');
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [state.appearance]);

  const planningYears = useMemo(
    () => calculatePlanningHorizonYears(age, targetAge),
    [age, targetAge],
  );
  const horizonYears = resolveHorizonYears(state, planningYears);
  const horizonLabel = formatHorizonLabel(
    state.horizonPreset,
    state.customHorizonYears,
    state.planningHorizonActive,
    planningYears,
  );

  const effectiveDailyMinutes = useMemo(() => {
    if (state.inputMode === 'breakdown') {
      return Math.min(state.awakeMinutes, sumCategoryMinutes(state.categories));
    }
    return state.dailyMinutes;
  }, [state.inputMode, state.categories, state.dailyMinutes, state.awakeMinutes]);

  const comparison = useMemo(
    () =>
      calculateScenarioComparison({
        dailyMinutes: effectiveDailyMinutes,
        awakeMinutes: state.awakeMinutes,
        activeDays: state.activeDays,
        horizonYears,
        reductionMinutes: state.reductionMinutes,
      }),
    [
      effectiveDailyMinutes,
      state.awakeMinutes,
      state.activeDays,
      horizonYears,
      state.reductionMinutes,
    ],
  );

  const goalAvailableMinutes =
    state.goalSource === 'total'
      ? comparison.baseline.annualMinutes
      : comparison.reallocated.annualMinutes;

  const handleToggleNoSave = (checked) => {
    setNoSave(checked);
    if (!setStorageOptOut(checked))
      setStorageNotice(
        'Browser storage is unavailable. Your privacy preference applies to this session.',
      );
    if (!checked) {
      saveStoredState(state);
    }
  };

  const handleResetAll = () => {
    if (!window.confirm('Reset your TIMELEAK estimates, goals, scenarios and appearance?')) return;
    clearStoredState();
    setState(createDefaultState());
    setAge(25);
    setTargetAge(65);
    setStorageNotice(null);
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header
        onOpenAppearance={() => setAppearanceOpen((v) => !v)}
        appearanceOpen={appearanceOpen}
        onResetAll={handleResetAll}
        appearanceButtonRef={appearanceBtnRef}
      />

      <AppearancePanel
        open={appearanceOpen}
        onClose={() => setAppearanceOpen(false)}
        appearance={state.appearance}
        noSave={noSave}
        onChangeAppearance={(patch) =>
          setState((s) => ({ ...s, appearance: { ...s.appearance, ...patch } }))
        }
        onToggleNoSave={handleToggleNoSave}
        onResetScenario={() =>
          setState((s) => ({
            ...s,
            reductionMinutes: 60,
            scenarioName: 'Evening wind-down',
            savedScenarios: [],
          }))
        }
        onResetGoals={() =>
          setState((s) => ({
            ...s,
            goalSource: 'reallocated',
            goalViewMode: 'equivalents',
            goals: DEFAULT_GOALS.map((g) => ({ ...g })),
            goalAllocations: { rest: 40, connect: 30, books: 30 },
          }))
        }
        onResetAppearance={() => setState((s) => ({ ...s, appearance: { ...DEFAULT_APPEARANCE } }))}
        onResetAll={handleResetAll}
        returnFocusRef={appearanceBtnRef}
      />

      <main id="main-content">
        {storageNotice && (
          <div className="container" style={{ paddingTop: 'var(--space-3)' }}>
            <div className="error-banner" role="status">
              {storageNotice}
            </div>
          </div>
        )}

        <HeroChronosphere />

        {/* 01 / YOUR DIGITAL DAY */}
        <section id="explore" className="page-section" aria-labelledby="explore-heading">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-kicker">01 / YOUR DIGITAL DAY</span>
                <h2 id="explore-heading" className="section-title">
                  Calibrate your daily estimate
                </h2>
              </div>
              <span className="badge badge-signal">Live local calculation</span>
            </div>

            <div className="grid-12">
              <div className="span-md-8 span-lg-6">
                <ExploreStudio
                  state={state}
                  age={age}
                  targetAge={targetAge}
                  planningYears={planningYears}
                  onChangeDailyMinutes={(val) => setState((s) => ({ ...s, dailyMinutes: val }))}
                  onChangeAwakeMinutes={(val) =>
                    setState((s) => ({
                      ...s,
                      awakeMinutes: val,
                      categories: fitCategories(s.categories, val),
                      dailyMinutes: Math.min(s.dailyMinutes, val),
                    }))
                  }
                  onChangeActiveDays={(val) => setState((s) => ({ ...s, activeDays: val }))}
                  onChangeInputMode={(mode) => setState((s) => ({ ...s, inputMode: mode }))}
                  onChangeHorizonPreset={(preset) =>
                    setState((s) => ({ ...s, horizonPreset: preset }))
                  }
                  onChangeCustomHorizonYears={(years) =>
                    setState((s) => ({ ...s, customHorizonYears: years }))
                  }
                  onTogglePlanningHorizon={(active) =>
                    setState((s) => ({ ...s, planningHorizonActive: active }))
                  }
                  onChangeAge={setAge}
                  onChangeTargetAge={setTargetAge}
                  onUpdateCategories={(categories) => setState((s) => ({ ...s, categories }))}
                />
              </div>

              <div
                className="span-md-8 span-lg-6"
                style={{ display: 'flex', flexDirection: 'column', gap: 'var(--grid-gap)' }}
              >
                <TimeDial
                  metrics={comparison.baseline}
                  unitFormat={state.appearance.unitFormat}
                  locale={state.appearance.locale}
                />
                <TimeCascade
                  metrics={comparison.baseline}
                  horizonLabel={horizonLabel}
                  locale={state.appearance.locale}
                />
              </div>

              {state.inputMode === 'breakdown' && (
                <div className="span-md-8 span-lg-12">
                  <ActivitySpectrum
                    categories={state.categories}
                    unitFormat={state.appearance.unitFormat}
                    locale={state.appearance.locale}
                  />
                </div>
              )}

              <div className="span-md-8 span-lg-6">
                <CalendarMosaic metrics={comparison.baseline} locale={state.appearance.locale} />
              </div>

              <div className="span-md-8 span-lg-6">
                <ProjectionObservatory
                  comparison={comparison}
                  horizonLabel={horizonLabel}
                  locale={state.appearance.locale}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 02 / THE WHAT-IF LAB */}
        <SimulatorLab
          state={state}
          comparison={comparison}
          horizonLabel={horizonLabel}
          onChangeReduction={(val) => setState((s) => ({ ...s, reductionMinutes: val }))}
          onChangeScenarioName={(name) => setState((s) => ({ ...s, scenarioName: name }))}
          onSaveScenario={() =>
            setState((s) => {
              if (s.savedScenarios.length >= 3) return s;
              const next = {
                id: `scen-${Date.now()}`,
                name: (s.scenarioName || '').trim() || `Scenario ${s.savedScenarios.length + 1}`,
                reductionMinutes: comparison.reductionMinutes,
              };
              return { ...s, savedScenarios: [...s.savedScenarios, next] };
            })
          }
          onLoadScenario={(scen) =>
            setState((s) => ({
              ...s,
              scenarioName: scen.name,
              reductionMinutes: Math.min(effectiveDailyMinutes, scen.reductionMinutes),
            }))
          }
          onRemoveScenario={(id) =>
            setState((s) => ({
              ...s,
              savedScenarios: s.savedScenarios.filter((sc) => sc.id !== id),
            }))
          }
        />

        {/* 03 / PERSONAL GOALS STUDIO */}
        <GoalsStudio
          state={state}
          comparison={comparison}
          goalAvailableMinutes={goalAvailableMinutes}
          onChangeGoalSource={(goalSource) => setState((s) => ({ ...s, goalSource }))}
          onChangeGoalViewMode={(goalViewMode) => setState((s) => ({ ...s, goalViewMode }))}
          onChangeGoalAllocation={(goalId, pct) =>
            setState((s) => ({
              ...s,
              goalAllocations: { ...s.goalAllocations, [goalId]: pct },
            }))
          }
          onAddGoal={(goal) => setState((s) => ({ ...s, goals: [...s.goals, goal] }))}
          onUpdateGoal={(goal) =>
            setState((s) => ({
              ...s,
              goals: s.goals.map((g) => (g.id === goal.id ? goal : g)),
            }))
          }
          onRemoveGoal={(id) =>
            setState((s) => ({
              ...s,
              goals: s.goals.filter((g) => g.id !== id),
            }))
          }
        />

        {/* Report & Export */}
        <section className="page-section" aria-label="Export and report">
          <div className="container">
            <ReportExportPanel
              state={state}
              metrics={comparison.baseline}
              comparison={comparison}
              horizonLabel={horizonLabel}
              goalAvailableMinutes={goalAvailableMinutes}
              onImportState={(imported) => setState(imported)}
            />
          </div>
        </section>

        {/* 04 / METHODOLOGY & PRIVACY */}
        <MethodologySection />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <div>TIMELEAK</div>
            <div style={{ marginTop: 4, fontSize: '0.75rem' }}>
              Inspired by the original Time Waste Calculator concept by berkindev; independently
              implemented as TIMELEAK.
            </div>
          </div>
          <div className="footer-signature">
            Crafted by <strong>RHLIVERSE</strong>
          </div>
        </div>
      </footer>
    </div>
  );
}

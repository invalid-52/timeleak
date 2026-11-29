/**
 * TIMELEAK Central Calculation Engine
 * Pure functions using integer minutes for inputs and exact arithmetic.
 */

export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_DAY = 1440;
export const DAYS_PER_WEEK = 7;
export const DAYS_PER_YEAR = 365;
export const MONTHS_PER_YEAR = 12;

export const MAX_AWAKE_MINUTES = 1440;
export const MIN_AWAKE_MINUTES = 60;
export const MAX_HORIZON_YEARS = 50;
export const MAX_GOALS = 20;
export const MAX_GOAL_NAME_LENGTH = 60;
export const MAX_GOAL_DESC_LENGTH = 160;

/**
 * Prevent -0 and non-finite numbers.
 */
export function normalizeFinite(value, fallback = 0) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Object.is(value, -0) || value === 0 ? 0 : value;
}

/**
 * Clamp a numeric value to [min, max], rejecting NaN/Infinity.
 */
export function clampFinite(value, min, max, fallback = min) {
  const num =
    typeof value === 'number' || (typeof value === 'string' && value.trim()) ? Number(value) : NaN;
  if (!Number.isFinite(num)) {
    return Math.min(max, Math.max(min, normalizeFinite(fallback, min)));
  }
  const clamped = Math.min(max, Math.max(min, num));
  return normalizeFinite(clamped, min);
}

/**
 * Parse an integer minute input safely. Returns { ok, value, error }.
 */
export function validateIntegerRange(rawValue, { min = 0, max = 1440, label = 'Value' } = {}) {
  if (
    (typeof rawValue === 'string' && !rawValue.trim()) ||
    rawValue === null ||
    rawValue === undefined
  ) {
    return { ok: false, value: null, error: `${label} is required.` };
  }
  const num = ['number', 'string'].includes(typeof rawValue) ? Number(rawValue) : NaN;
  if (!Number.isFinite(num)) {
    return { ok: false, value: null, error: `${label} must be a valid number.` };
  }
  if (num < min || num > max) {
    return { ok: false, value: null, error: `${label} must be between ${min} and ${max}.` };
  }
  return { ok: true, value: normalizeFinite(Math.round(num), min), error: null };
}

/**
 * Compute core time metrics for a given daily minutes D, awake minutes W,
 * active days per week F, and horizon Y (years).
 */
export function calculateTimeMetrics({
  dailyMinutes = 240,
  awakeMinutes = 960,
  activeDays = 7,
  horizonYears = 1,
} = {}) {
  const W = Math.round(clampFinite(awakeMinutes, MIN_AWAKE_MINUTES, MAX_AWAKE_MINUTES, 960));
  const D = Math.round(clampFinite(dailyMinutes, 0, W, 0));
  const F = Math.round(clampFinite(activeDays, 0, DAYS_PER_WEEK, 7));
  const Y = clampFinite(horizonYears, 0, 120, 1);

  const weeklyMinutes = normalizeFinite(D * F);
  // Keep exact D * 365 when F === 7 to avoid floating point precision artifacts
  const annualMinutes = normalizeFinite(
    F === DAYS_PER_WEEK ? D * DAYS_PER_YEAR : (D * F * DAYS_PER_YEAR) / DAYS_PER_WEEK,
  );
  const averageMonthMinutes = normalizeFinite(annualMinutes / MONTHS_PER_YEAR);
  const horizonMinutes = normalizeFinite(annualMinutes * Y);
  const awakeSharePercent = W > 0 ? normalizeFinite((100 * D) / W) : null;
  const fullDayEquivalent = normalizeFinite(annualMinutes / MINUTES_PER_DAY);
  const horizonDayEquivalent = normalizeFinite(horizonMinutes / MINUTES_PER_DAY);
  const sleepMinutes = Math.max(0, MINUTES_PER_DAY - W);
  const otherAwakeMinutes = Math.max(0, W - D);

  return {
    dailyMinutes: D,
    awakeMinutes: W,
    activeDays: F,
    horizonYears: Y,
    weeklyMinutes,
    annualMinutes,
    averageMonthMinutes,
    horizonMinutes,
    awakeSharePercent,
    fullDayEquivalent,
    horizonDayEquivalent,
    sleepMinutes,
    otherAwakeMinutes,
  };
}

/**
 * Compute baseline and what-if scenario metrics using the exact same formulas.
 */
export function calculateScenarioComparison({
  dailyMinutes = 240,
  awakeMinutes = 960,
  activeDays = 7,
  horizonYears = 1,
  reductionMinutes = 60,
} = {}) {
  const baseline = calculateTimeMetrics({
    dailyMinutes,
    awakeMinutes,
    activeDays,
    horizonYears,
  });

  const R = Math.round(clampFinite(reductionMinutes, 0, baseline.dailyMinutes, 0));
  const scenarioDailyMinutes = Math.max(0, baseline.dailyMinutes - R);

  const scenario = calculateTimeMetrics({
    dailyMinutes: scenarioDailyMinutes,
    awakeMinutes: baseline.awakeMinutes,
    activeDays: baseline.activeDays,
    horizonYears: baseline.horizonYears,
  });

  const reallocated = calculateTimeMetrics({
    dailyMinutes: R,
    awakeMinutes: baseline.awakeMinutes,
    activeDays: baseline.activeDays,
    horizonYears: baseline.horizonYears,
  });

  return {
    reductionMinutes: R,
    baseline,
    scenario,
    reallocated,
  };
}

/**
 * Compute optional planning-horizon years from current age and target age.
 * Never assumes a universal lifespan.
 */
export function calculatePlanningHorizonYears(age, targetAge) {
  const safeAge = clampFinite(age, 0, 120, 25);
  const safeTarget = clampFinite(targetAge, 0, 120, 65);
  return normalizeFinite(Math.max(0, safeTarget - safeAge));
}

/**
 * Compute whole units and remainder minutes for a single goal.
 * Rejects zero or non-finite goal duration.
 */
export function calculateGoalEquivalent(availableMinutes, minutesPerUnit) {
  const safeAvailable = normalizeFinite(Math.max(0, Number(availableMinutes) || 0));
  const unitMinutes = Number(minutesPerUnit);
  if (!Number.isFinite(unitMinutes) || unitMinutes <= 0) {
    return { valid: false, wholeUnits: 0, remainderMinutes: safeAvailable, fractionalUnits: 0 };
  }
  if (!Number.isFinite(safeAvailable / unitMinutes))
    return { valid: false, wholeUnits: 0, remainderMinutes: safeAvailable, fractionalUnits: 0 };
  const wholeUnits = Math.floor(safeAvailable / unitMinutes);
  const remainderMinutes = normalizeFinite(safeAvailable - wholeUnits * unitMinutes);
  const fractionalUnits = normalizeFinite(safeAvailable / unitMinutes);
  return {
    valid: true,
    wholeUnits,
    remainderMinutes,
    fractionalUnits,
  };
}

/**
 * Distribute availableMinutes across goals using percentage allocations (0-100).
 * Ensures total never exceeds 100% (no double counting) and surfaces unallocated time.
 */
export function calculateGoalAllocations(availableMinutes, goals, allocationsMap = {}) {
  const safeAvailable = normalizeFinite(Math.max(0, Number(availableMinutes) || 0));
  let runningTotal = 0;

  const items = goals.map((goal) => {
    const rawPct = allocationsMap[goal.id] ?? 0;
    const validPct = clampFinite(rawPct, 0, 100, 0);
    const allowedPct = Math.min(validPct, Math.max(0, 100 - runningTotal));
    runningTotal = normalizeFinite(runningTotal + allowedPct);

    const allocatedMinutes = normalizeFinite(safeAvailable * (allowedPct / 100));
    const eq = calculateGoalEquivalent(allocatedMinutes, goal.minutesPerUnit);

    return {
      goalId: goal.id,
      percent: allowedPct,
      allocatedMinutes,
      ...eq,
    };
  });

  const unallocatedPercent = normalizeFinite(Math.max(0, 100 - runningTotal));
  const unallocatedMinutes = normalizeFinite(safeAvailable * (unallocatedPercent / 100));

  return {
    items,
    totalAllocatedPercent: runningTotal,
    unallocatedPercent,
    unallocatedMinutes,
  };
}

/**
 * Build cumulative constant-rate projection points for the Projection Observatory.
 */
export function buildProjectionSeries({
  annualMinutes = 0,
  scenarioAnnualMinutes = 0,
  horizonYears = 1,
  steps = 12,
} = {}) {
  const safeHorizon = clampFinite(horizonYears, 0, 120, 1);
  const safeSteps = Math.round(clampFinite(steps, 2, 60, 12));
  const points = [];

  for (let i = 0; i <= safeSteps; i += 1) {
    const fraction = i / safeSteps;
    const yearMark = normalizeFinite(safeHorizon * fraction);
    const baselineHours = normalizeFinite((annualMinutes * yearMark) / MINUTES_PER_HOUR);
    const scenarioHours = normalizeFinite((scenarioAnnualMinutes * yearMark) / MINUTES_PER_HOUR);
    points.push({
      index: i,
      yearMark,
      baselineHours,
      scenarioHours,
      reallocatedHours: normalizeFinite(Math.max(0, baselineHours - scenarioHours)),
    });
  }

  return points;
}

/**
 * Sum breakdown categories safely.
 */
export function sumCategoryMinutes(categories = []) {
  return categories.reduce((acc, cat) => {
    const mins = Math.round(clampFinite(cat?.minutes ?? 0, 0, MAX_AWAKE_MINUTES, 0));
    return acc + mins;
  }, 0);
}

export function fitCategories(categories, awakeMinutes) {
  let remaining = awakeMinutes;
  return categories.map((category) => {
    const minutes = Math.min(category.minutes, remaining);
    remaining -= minutes;
    return { ...category, minutes };
  });
}

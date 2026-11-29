import { describe, it, expect } from 'vitest';
import {
  calculateTimeMetrics,
  calculateScenarioComparison,
  calculateGoalEquivalent,
  calculateGoalAllocations,
  calculatePlanningHorizonYears,
  validateIntegerRange,
  clampFinite,
  buildProjectionSeries,
} from '../lib/calculations.js';

describe('TIMELEAK calculation engine', () => {
  it('computes 4h/day, 7 days/week, 16h awake accurately', () => {
    const m = calculateTimeMetrics({
      dailyMinutes: 240,
      awakeMinutes: 960,
      activeDays: 7,
      horizonYears: 1,
    });

    expect(m.weeklyMinutes / 60).toBe(28);
    expect(m.annualMinutes / 60).toBe(1460);
    expect(m.fullDayEquivalent).toBeCloseTo(60.8333, 4);
    expect(m.awakeSharePercent).toBe(25);
  });

  it('computes 1h/day reduction from 4h/day, 7 days/week', () => {
    const comp = calculateScenarioComparison({
      dailyMinutes: 240,
      awakeMinutes: 960,
      activeDays: 7,
      horizonYears: 1,
      reductionMinutes: 60,
    });

    expect(comp.reallocated.annualMinutes / 60).toBe(365);
    expect(comp.scenario.annualMinutes / 60).toBe(1095);
    expect(comp.scenario.dailyMinutes).toBe(180);
  });

  it('computes 2h/day, 5 days/week using 365/7 annual model', () => {
    const m = calculateTimeMetrics({
      dailyMinutes: 120,
      awakeMinutes: 960,
      activeDays: 5,
      horizonYears: 1,
    });

    expect(m.weeklyMinutes / 60).toBe(10);
    expect(m.annualMinutes / 60).toBeCloseTo(521.4286, 4);
  });

  it('handles 0h/day and 0 active days/week as valid zero states', () => {
    const zeroDaily = calculateTimeMetrics({
      dailyMinutes: 0,
      awakeMinutes: 960,
      activeDays: 7,
      horizonYears: 1,
    });
    expect(zeroDaily.weeklyMinutes).toBe(0);
    expect(zeroDaily.annualMinutes).toBe(0);
    expect(zeroDaily.awakeSharePercent).toBe(0);

    const zeroDays = calculateTimeMetrics({
      dailyMinutes: 240,
      awakeMinutes: 960,
      activeDays: 0,
      horizonYears: 1,
    });
    expect(zeroDays.weeklyMinutes).toBe(0);
    expect(zeroDays.annualMinutes).toBe(0);
  });

  it('computes 4h/day, 7 days/week over 5 years = 7,300h', () => {
    const m = calculateTimeMetrics({
      dailyMinutes: 240,
      awakeMinutes: 960,
      activeDays: 7,
      horizonYears: 5,
    });
    expect(m.horizonMinutes / 60).toBe(7300);
  });

  it('computes 365h available at 6h/book = 60 whole books, 5h remainder', () => {
    const eq = calculateGoalEquivalent(365 * 60, 6 * 60);
    expect(eq.valid).toBe(true);
    expect(eq.wholeUnits).toBe(60);
    expect(eq.remainderMinutes / 60).toBe(5);
  });

  it('returns zero planning horizon when target age equals current age', () => {
    expect(calculatePlanningHorizonYears(30, 30)).toBe(0);
    expect(calculatePlanningHorizonYears(45, 30)).toBe(0);
    expect(calculatePlanningHorizonYears(25, 65)).toBe(40);
  });

  it('rejects or safely recovers from invalid strings, negative values, NaN, and zero goal duration', () => {
    expect(clampFinite(NaN, 0, 100, 10)).toBe(10);
    expect(clampFinite(Infinity, 0, 100, 10)).toBe(10);
    expect(clampFinite(-50, 0, 100, 10)).toBe(0);
    expect(clampFinite(-0, 0, 100, 0)).toBe(0);
    expect(Object.is(clampFinite(-0, 0, 100, 0), -0)).toBe(false);

    const badInt = validateIntegerRange('abc', { min: 0, max: 960, label: 'Screen time' });
    expect(badInt.ok).toBe(false);

    const zeroGoal = calculateGoalEquivalent(1000, 0);
    expect(zeroGoal.valid).toBe(false);
    expect(zeroGoal.wholeUnits).toBe(0);

    const negGoal = calculateGoalEquivalent(1000, -60);
    expect(negGoal.valid).toBe(false);
  });

  it('clamps scenario reduction between 0 and baseline dailyMinutes', () => {
    const comp = calculateScenarioComparison({
      dailyMinutes: 120,
      awakeMinutes: 960,
      activeDays: 7,
      horizonYears: 1,
      reductionMinutes: 300,
    });
    expect(comp.reductionMinutes).toBe(120);
    expect(comp.scenario.dailyMinutes).toBe(0);
    expect(comp.reallocated.dailyMinutes).toBe(120);
  });

  it('normalizes goal allocations to at most 100% and reports unallocated time', () => {
    const goals = [
      { id: 'a', minutesPerUnit: 60 },
      { id: 'b', minutesPerUnit: 120 },
    ];
    const alloc = calculateGoalAllocations(600, goals, { a: 60, b: 60 });
    expect(alloc.totalAllocatedPercent).toBe(100);
    expect(alloc.items[0].percent).toBe(60);
    expect(alloc.items[1].percent).toBe(40);
    expect(alloc.unallocatedPercent).toBe(0);

    const partial = calculateGoalAllocations(600, goals, { a: 25, b: 25 });
    expect(partial.totalAllocatedPercent).toBe(50);
    expect(partial.unallocatedPercent).toBe(50);
    expect(partial.unallocatedMinutes).toBe(300);
  });

  it('builds consistent projection series', () => {
    const series = buildProjectionSeries({
      annualMinutes: 1460 * 60,
      scenarioAnnualMinutes: 1095 * 60,
      horizonYears: 5,
      steps: 5,
    });
    expect(series).toHaveLength(6);
    expect(series[0].baselineHours).toBe(0);
    expect(series[5].baselineHours).toBe(7300);
    expect(series[5].scenarioHours).toBe(5475);
    expect(series[5].reallocatedHours).toBe(1825);
  });
});

it('projects a zero-length horizon even with invalid sampling input', () => {
  const points = buildProjectionSeries({ annualMinutes: 600, horizonYears: 0, steps: NaN });
  expect(points).toHaveLength(13);
  expect(points.every((p) => p.baselineHours === 0)).toBe(true);
});

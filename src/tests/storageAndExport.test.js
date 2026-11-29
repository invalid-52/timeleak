import { calculateScenarioComparison } from '../lib/calculations.js';
import { describe, it, expect, beforeEach } from 'vitest';
import {
  STORAGE_KEY,
  loadStoredState,
  saveStoredState,
  setStorageOptOut,
  createDefaultState,
} from '../lib/storage.js';
import {
  buildCsvReport,
  buildPlainTextSummary,
  escapeCsvCell,
  parseAndValidateJsonImport,
  sanitizeFilename,
} from '../lib/export.js';

describe('storage and export utilities', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('recovers safely from corrupt JSON in localStorage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{broken-json');
    const loaded = loadStoredState();
    expect(loaded.recovered).toBe(true);
    expect(loaded.state.dailyMinutes).toBe(240);
  });

  it('recovers safely from unrecognized schema version', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ schemaVersion: 999, dailyMinutes: 100 }),
    );
    const loaded = loadStoredState();
    expect(loaded.recovered).toBe(true);
    expect(loaded.error).toContain('older or unrecognized');
  });

  it('respects storage opt-out and clears existing stored data', () => {
    const s = createDefaultState();
    s.dailyMinutes = 180;
    saveStoredState(s);
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();

    setStorageOptOut(true);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(saveStoredState(s)).toBe(false);
  });

  it('escapes spreadsheet formula characters in CSV cells', () => {
    expect(escapeCsvCell('=CMD()')).toBe("'=CMD()");
    expect(escapeCsvCell('+1+1')).toBe("'+1+1");
    expect(escapeCsvCell('-10')).toBe("'-10");
    expect(escapeCsvCell('@SUM(A1)')).toBe("'@SUM(A1)");
    expect(escapeCsvCell('hello, world')).toBe('"hello, world"');
  });

  it('sanitizes filenames and validates JSON imports', () => {
    expect(sanitizeFilename('My Report / 2026!')).toBe('my-report-2026');
    expect(parseAndValidateJsonImport('not json').ok).toBe(false);
    expect(parseAndValidateJsonImport('{"foo":1}').ok).toBe(false);

    const valid = parseAndValidateJsonImport(
      JSON.stringify({ settings: { dailyMinutes: 150, awakeMinutes: 900 } }),
    );
    expect(valid.ok).toBe(true);
    expect(valid.state.dailyMinutes).toBe(150);
  });
});

it('restores the breakdown scenario independently of its saved quick estimate', () => {
  const s = createDefaultState();
  Object.assign(s, { inputMode: 'breakdown', dailyMinutes: 0, reductionMinutes: 120 });
  saveStoredState(s);
  expect(loadStoredState().state.reductionMinutes).toBe(120);
});

it('normalizes invalid colors, duplicate identifiers, excessive totals and schema versions', () => {
  const result = parseAndValidateJsonImport(
    JSON.stringify({
      awakeMinutes: 60,
      dailyMinutes: null,
      categories: [
        { id: 'same', minutes: 45, color: 'invalid' },
        { id: 'same', minutes: 45 },
      ],
    }),
  );
  expect(result.state.categories.map((c) => c.minutes)).toEqual([45, 15]);
  expect(result.state.dailyMinutes).toBe(60);
  expect(result.state.categories[0].color).toBe('var(--chart-1)');
  expect(new Set(result.state.categories.map((c) => c.id)).size).toBe(2);
  expect(parseAndValidateJsonImport('{"schemaVersion":99,"dailyMinutes":0}').ok).toBe(false);
});

it('exports the same allocation shown in the goal editor', () => {
  const state = createDefaultState();
  state.goalViewMode = 'allocation';
  state.goalAllocations = { rest: 50 };
  const comparison = calculateScenarioComparison();
  const data = {
    state,
    metrics: comparison.baseline,
    comparison,
    horizonLabel: '1 year',
    goalAvailableMinutes: 600,
  };
  expect(buildCsvReport(data)).toContain('Allocated goal,Unstructured rest,5,sessions');
  expect(buildPlainTextSummary(data)).toContain('Unstructured rest: 5 sessions');
});

import { SUPPORTED_LOCALES } from './format.js';
import {
  clampFinite,
  fitCategories,
  sumCategoryMinutes,
  MAX_AWAKE_MINUTES,
  MIN_AWAKE_MINUTES,
  MAX_HORIZON_YEARS,
  MAX_GOALS,
  MAX_GOAL_NAME_LENGTH,
  MAX_GOAL_DESC_LENGTH,
} from './calculations.js';

export const STORAGE_KEY = 'timeleak_state_v1';
export const OPT_OUT_KEY = 'timeleak_no_save';
export const SCHEMA_VERSION = 1;

export const DEFAULT_CATEGORIES = [
  { id: 'social', name: 'Social media', minutes: 90, icon: 'connect', color: 'var(--chart-1)' },
  {
    id: 'streaming',
    name: 'Streaming & video',
    minutes: 60,
    icon: 'film',
    color: 'var(--chart-2)',
  },
  { id: 'browsing', name: 'Browsing & news', minutes: 45, icon: 'focus', color: 'var(--chart-4)' },
  { id: 'gaming', name: 'Gaming', minutes: 30, icon: 'create', color: 'var(--chart-5)' },
  { id: 'messaging', name: 'Messaging', minutes: 15, icon: 'rest', color: 'var(--chart-6)' },
];

export const DEFAULT_GOALS = [
  {
    id: 'rest',
    name: 'Unstructured rest',
    description: 'Quiet recovery, daydreaming, or a screen-free pause.',
    singularUnit: 'session',
    pluralUnit: 'sessions',
    minutesPerUnit: 60,
    icon: 'rest',
    accent: 'signal',
  },
  {
    id: 'connect',
    name: 'Catching up with friends',
    description: 'Unrushed conversations, shared meals, or calls.',
    singularUnit: 'session',
    pluralUnit: 'sessions',
    minutesPerUnit: 60,
    icon: 'connect',
    accent: 'chart-2',
  },
  {
    id: 'books',
    name: 'Reading books',
    description: 'Estimated at roughly 6 hours per average book.',
    singularUnit: 'book',
    pluralUnit: 'books',
    minutesPerUnit: 360,
    icon: 'book',
    accent: 'signal',
  },
  {
    id: 'outdoors',
    name: 'Time outdoors',
    description: 'Walks, daylight breaks, or time in green spaces.',
    singularUnit: 'session',
    pluralUnit: 'sessions',
    minutesPerUnit: 60,
    icon: 'outdoors',
    accent: 'chart-2',
  },
  {
    id: 'creative',
    name: 'Creative projects',
    description: 'Writing, music, sketching, or building something personal.',
    singularUnit: 'project',
    pluralUnit: 'projects',
    minutesPerUnit: 600,
    icon: 'create',
    accent: 'chart-4',
  },
  {
    id: 'film',
    name: 'Intentional cinema',
    description: 'Watching a full feature film without multitasking.',
    singularUnit: 'movie',
    pluralUnit: 'movies',
    minutesPerUnit: 120,
    icon: 'film',
    accent: 'chart-5',
  },
  {
    id: 'language',
    name: 'Language study',
    description: 'Rough 600-hour learning milestone (not a fluency guarantee).',
    singularUnit: 'milestone',
    pluralUnit: 'milestones',
    minutesPerUnit: 36000,
    icon: 'learn',
    accent: 'chart-6',
  },
  {
    id: 'marathon',
    name: 'Marathon training',
    description: 'Optional rough 500-hour arithmetic equivalent, not training advice.',
    singularUnit: 'block',
    pluralUnit: 'blocks',
    minutesPerUnit: 30000,
    icon: 'custom',
    accent: 'comparison',
  },
];

export const DEFAULT_APPEARANCE = {
  theme: 'obsidian', // 'obsidian' | 'paper' | 'midnight' | 'monochrome' | 'system'
  accent: 'default', // 'default' | 'lime' | 'cyan' | 'amber' | 'olive'
  density: 'comfortable', // 'comfortable' | 'compact'
  motion: 'system', // 'system' | 'reduced' | 'off'
  unitFormat: 'hm', // 'hm' | 'decimal'
  locale: 'en-US',
  reportTitle: 'My TIMELEAK Snapshot',
};

export function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    inputMode: 'quick', // 'quick' | 'breakdown'
    dailyMinutes: 240,
    awakeMinutes: 960,
    activeDays: 7,
    horizonPreset: 'year', // 'week' | 'month' | 'year' | '5years' | 'custom'
    customHorizonYears: 3,
    planningHorizonActive: false,
    // Age is intentionally NOT persisted by default; kept in memory only if user opts in
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    reductionMinutes: 60,
    scenarioName: 'Evening wind-down',
    savedScenarios: [],
    goals: DEFAULT_GOALS.map((g) => ({ ...g })),
    goalSource: 'reallocated', // 'total' | 'reallocated'
    goalViewMode: 'equivalents', // 'equivalents' | 'allocation'
    goalAllocations: { rest: 40, connect: 30, books: 30 },
    appearance: { ...DEFAULT_APPEARANCE },
  };
}

function sanitizeText(val, maxLen, fallback = '') {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen) || fallback;
}

export function sanitizeState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const awakeMinutes = Math.round(
    clampFinite(raw.awakeMinutes, MIN_AWAKE_MINUTES, MAX_AWAKE_MINUTES, base.awakeMinutes),
  );
  const dailyMinutes = Math.round(
    clampFinite(raw.dailyMinutes, 0, awakeMinutes, base.dailyMinutes),
  );
  const activeDays = Math.round(clampFinite(raw.activeDays, 0, 7, base.activeDays));
  const customHorizonYears = Math.round(
    clampFinite(raw.customHorizonYears, 1, MAX_HORIZON_YEARS, base.customHorizonYears),
  );

  const validPresets = ['week', 'month', 'year', '5years', 'custom'];
  const horizonPreset = validPresets.includes(raw.horizonPreset)
    ? raw.horizonPreset
    : base.horizonPreset;

  const candidates = Array.isArray(raw.categories)
    ? raw.categories.slice(0, 12).map((c, idx) => ({
        id: sanitizeText(c?.id, 32, `cat-${idx}`),
        name: sanitizeText(c?.name, 40, 'Activity'),
        minutes: Math.round(clampFinite(c?.minutes, 0, awakeMinutes, 0)),
        icon: sanitizeText(c?.icon, 24, 'custom'),
        color:
          typeof c?.color === 'string' && /^var\(--chart-[1-6]\)$/.test(c.color)
            ? c.color
            : 'var(--chart-1)',
      }))
    : base.categories;

  const categories = fitCategories(candidates, awakeMinutes);
  const activeTotal = raw.inputMode === 'breakdown' ? sumCategoryMinutes(categories) : dailyMinutes;
  const reductionMinutes = Math.round(clampFinite(raw.reductionMinutes, 0, activeTotal, 60));

  const goals =
    Array.isArray(raw.goals) && raw.goals.length > 0
      ? raw.goals.slice(0, MAX_GOALS).map((g, idx) => ({
          id: sanitizeText(g?.id, 32, `goal-${idx}`),
          name: sanitizeText(g?.name, MAX_GOAL_NAME_LENGTH, 'Custom goal'),
          description: sanitizeText(g?.description, MAX_GOAL_DESC_LENGTH, ''),
          singularUnit: sanitizeText(g?.singularUnit, 24, 'unit'),
          pluralUnit: sanitizeText(g?.pluralUnit, 24, 'units'),
          minutesPerUnit: Math.round(clampFinite(g?.minutesPerUnit, 1, 600000, 60)),
          icon: sanitizeText(g?.icon, 24, 'custom'),
          accent: sanitizeText(g?.accent, 24, 'signal'),
        }))
      : base.goals;

  const savedScenarios = Array.isArray(raw.savedScenarios)
    ? raw.savedScenarios.slice(0, 3).map((s, idx) => ({
        id: sanitizeText(s?.id, 32, `scen-${idx}`),
        name: sanitizeText(s?.name, 48, `Scenario ${idx + 1}`),
        reductionMinutes: Math.round(clampFinite(s?.reductionMinutes, 0, MAX_AWAKE_MINUTES, 0)),
      }))
    : [];

  const validThemes = ['obsidian', 'paper', 'midnight', 'monochrome', 'system'];
  const validAccents = ['default', 'lime', 'cyan', 'amber', 'olive'];
  const validDensities = ['comfortable', 'compact'];
  const validMotions = ['system', 'reduced', 'off'];
  const validFormats = ['hm', 'decimal'];

  const appRaw = raw.appearance && typeof raw.appearance === 'object' ? raw.appearance : {};
  const appearance = {
    theme: validThemes.includes(appRaw.theme) ? appRaw.theme : base.appearance.theme,
    accent: validAccents.includes(appRaw.accent) ? appRaw.accent : base.appearance.accent,
    density: validDensities.includes(appRaw.density) ? appRaw.density : base.appearance.density,
    motion: validMotions.includes(appRaw.motion) ? appRaw.motion : base.appearance.motion,
    unitFormat: validFormats.includes(appRaw.unitFormat)
      ? appRaw.unitFormat
      : base.appearance.unitFormat,
    locale: SUPPORTED_LOCALES.some((l) => l.id === appRaw.locale)
      ? appRaw.locale
      : base.appearance.locale,
    reportTitle: sanitizeText(appRaw.reportTitle, 60, base.appearance.reportTitle),
  };

  for (const rows of [categories, goals, savedScenarios]) {
    const ids = new Set();
    rows.forEach((row, index) => {
      let id = row.id;
      if (!/^[a-zA-Z0-9_-]+$/.test(id) || id in Object.prototype || ids.has(id)) {
        id = 'item-' + index;
        while (ids.has(id)) id += '-';
      }
      ids.add(id);
      row.id = id;
    });
  }
  let remainingPercent = 100;
  const goalAllocations = Object.fromEntries(
    goals.map((goal) => {
      const percent = clampFinite(
        (raw.goalAllocations ?? base.goalAllocations)[goal.id],
        0,
        remainingPercent,
        0,
      );
      remainingPercent -= percent;
      return [goal.id, percent];
    }),
  );

  return {
    schemaVersion: SCHEMA_VERSION,
    inputMode: raw.inputMode === 'breakdown' ? 'breakdown' : 'quick',
    dailyMinutes,
    awakeMinutes,
    activeDays,
    horizonPreset,
    customHorizonYears,
    planningHorizonActive: false,
    categories,
    reductionMinutes,
    scenarioName: sanitizeText(raw.scenarioName, 48, base.scenarioName),
    savedScenarios,
    goals,
    goalSource: raw.goalSource === 'total' ? 'total' : 'reallocated',
    goalViewMode: raw.goalViewMode === 'allocation' ? 'allocation' : 'equivalents',
    goalAllocations,
    appearance,
  };
}

export function isStorageOptedOut() {
  try {
    return window.localStorage.getItem(OPT_OUT_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setStorageOptOut(optOut) {
  try {
    if (optOut) {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.setItem(OPT_OUT_KEY, 'true');
    } else {
      window.localStorage.removeItem(OPT_OUT_KEY);
    }
    return true;
  } catch {
    return false;
  }
}

export function loadStoredState() {
  if (isStorageOptedOut()) {
    return { state: createDefaultState(), recovered: false, error: null };
  }
  try {
    const rawText = window.localStorage.getItem(STORAGE_KEY);
    if (!rawText) {
      return { state: createDefaultState(), recovered: false, error: null };
    }
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== SCHEMA_VERSION) {
      return {
        state: createDefaultState(),
        recovered: true,
        error: 'Saved settings used an older or unrecognized format and were safely reset.',
      };
    }
    return { state: sanitizeState(parsed), recovered: false, error: null };
  } catch {
    return {
      state: createDefaultState(),
      recovered: true,
      error: 'Saved settings could not be read and were safely reset.',
    };
  }
}

export function saveStoredState(state) {
  if (isStorageOptedOut()) return false;
  try {
    const safeToSave = sanitizeState(state);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeToSave));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

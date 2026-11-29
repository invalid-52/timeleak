import { formatDuration, formatHours, formatDays, formatPercent, pluralize } from './format.js';
import {
  calculateGoalEquivalent,
  calculateGoalAllocations,
  MINUTES_PER_HOUR,
} from './calculations.js';
import { sanitizeState, SCHEMA_VERSION } from './storage.js';

export function sanitizeFilename(name, fallback = 'timeleak-report') {
  const cleaned = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || fallback;
}

/**
 * Escape spreadsheet formula characters (=, +, -, @, tab, CR) in CSV cells.
 */
export function escapeCsvCell(value) {
  const str = String(value ?? '');
  const needsFormulaPrefix = /^(?:[\t\r\n]|\s*[=+\-@])/.test(str);
  const safe = needsFormulaPrefix ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function reportGoals(state, minutes) {
  if (state.goalViewMode === 'allocation') {
    return calculateGoalAllocations(minutes, state.goals, state.goalAllocations).items;
  }
  return state.goals.map((goal) => calculateGoalEquivalent(minutes, goal.minutesPerUnit));
}

export function buildPlainTextSummary({
  state,
  metrics,
  comparison,
  horizonLabel,
  goalAvailableMinutes,
}) {
  const { locale, unitFormat, reportTitle } = state.appearance;
  const equivalents = reportGoals(state, goalAvailableMinutes);
  const lines = [
    `${reportTitle || 'TIMELEAK Snapshot'} — TIMELEAK · RHLIVERSE`,
    `Illustrative estimate (not observed device tracking)`,
    '',
    `Daily discretionary screen time: ${formatDuration(metrics.dailyMinutes, {
      unitFormat,
      locale,
    })}`,
    `Awake time estimate: ${formatDuration(metrics.awakeMinutes, {
      unitFormat,
      locale,
    })} (${formatPercent(metrics.awakeSharePercent, { locale })} on active days)`,
    `Active days per week: ${metrics.activeDays} / 7`,
    `Selected horizon: ${horizonLabel}`,
    '',
    `Current-rate totals:`,
    `- Weekly: ${formatHours(metrics.weeklyMinutes, { locale, maximumFractionDigits: 1 })} hours`,
    `- Average month: ${formatHours(metrics.averageMonthMinutes, {
      locale,
      maximumFractionDigits: 1,
    })} hours`,
    `- Annual (365/7 model): ${formatHours(metrics.annualMinutes, {
      locale,
      maximumFractionDigits: 1,
    })} hours (${formatDays(metrics.fullDayEquivalent, { locale })} equivalent 24h days)`,
    `- Horizon total: ${formatHours(metrics.horizonMinutes, {
      locale,
      maximumFractionDigits: 1,
    })} hours`,
    '',
    `What-if scenario (${state.scenarioName || 'Scenario'}):`,
    `- Daily change: -${formatDuration(comparison.reductionMinutes, {
      unitFormat,
      locale,
    })} -> ${formatDuration(comparison.scenario.dailyMinutes, { unitFormat, locale })}/day`,
    `- Annual time reallocated: ${formatHours(comparison.reallocated.annualMinutes, {
      locale,
      maximumFractionDigits: 1,
    })} hours`,
    `- Horizon time reallocated: ${formatHours(comparison.reallocated.horizonMinutes, {
      locale,
      maximumFractionDigits: 1,
    })} hours`,
    '',
    `Personal goal illustrations (based on ${formatHours(goalAvailableMinutes, {
      locale,
      maximumFractionDigits: 1,
    })} hours):`,
    ...state.goals.map((goal, index) => {
      const eq = equivalents[index];
      const unit = pluralize(eq.wholeUnits, goal.singularUnit, goal.pluralUnit);
      const remHours = (eq.remainderMinutes / MINUTES_PER_HOUR).toFixed(1);
      return `- ${goal.name}: ${eq.wholeUnits} ${unit} (${remHours}h remainder)`;
    }),
    '',
    `Generated locally in your browser. Zero tracking, zero server uploads.`,
  ];
  return lines.join('\n');
}

export function buildCsvReport({ state, metrics, comparison, goalAvailableMinutes }) {
  const rows = [
    ['Section', 'Metric', 'Value', 'Unit', 'Note'],
    [
      'Baseline',
      'Daily discretionary screen time',
      metrics.dailyMinutes,
      'minutes',
      'User-entered estimate',
    ],
    ['Baseline', 'Awake time per day', metrics.awakeMinutes, 'minutes', 'Contextual denominator'],
    ['Baseline', 'Active days per week', metrics.activeDays, 'days/week', '0-7'],
    ['Baseline', 'Weekly total', (metrics.weeklyMinutes / 60).toFixed(2), 'hours', 'D * F'],
    [
      'Baseline',
      'Average month total',
      (metrics.averageMonthMinutes / 60).toFixed(2),
      'hours',
      'Annual / 12',
    ],
    [
      'Baseline',
      'Annual total',
      (metrics.annualMinutes / 60).toFixed(2),
      'hours',
      '365/7 arithmetic model',
    ],
    [
      'Baseline',
      'Annual 24h-day equivalents',
      metrics.fullDayEquivalent.toFixed(4),
      'days',
      'Annual / 1440',
    ],
    [
      'Baseline',
      'Horizon total',
      (metrics.horizonMinutes / 60).toFixed(2),
      'hours',
      `${metrics.horizonYears} years`,
    ],
    ['Scenario', 'Scenario name', state.scenarioName || 'Scenario', 'text', 'User-defined'],
    ['Scenario', 'Daily reduction', comparison.reductionMinutes, 'minutes', 'Clamped 0..D'],
    [
      'Scenario',
      'Scenario daily screen time',
      comparison.scenario.dailyMinutes,
      'minutes',
      'D - R',
    ],
    [
      'Scenario',
      'Annual reallocated',
      (comparison.reallocated.annualMinutes / 60).toFixed(2),
      'hours',
      'R * F * 365/7',
    ],
    [
      'Scenario',
      'Horizon reallocated',
      (comparison.reallocated.horizonMinutes / 60).toFixed(2),
      'hours',
      'Constant-rate projection',
    ],
  ];

  const equivalents = reportGoals(state, goalAvailableMinutes);
  state.goals.forEach((goal, index) => {
    const eq = equivalents[index];
    rows.push([
      state.goalViewMode === 'allocation' ? 'Allocated goal' : 'Goal illustration',
      goal.name,
      eq.wholeUnits,
      pluralize(eq.wholeUnits, goal.singularUnit, goal.pluralUnit),
      `Annual goal (${(eq.remainderMinutes / 60).toFixed(1)}h remainder)`,
    ]);
  });

  return rows.map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}

export function buildJsonExport(state, metrics, comparison) {
  const safeState = sanitizeState(state);
  return JSON.stringify(
    {
      product: 'TIMELEAK',
      signature: 'RHLIVERSE',
      exportedAt: new Date().toISOString(),
      note: 'User-entered estimates. Custom names and report titles are included. Ages are omitted.',
      settings: safeState,
      computed: {
        weeklyHours: Number((metrics.weeklyMinutes / 60).toFixed(2)),
        annualHours: Number((metrics.annualMinutes / 60).toFixed(2)),
        fullDayEquivalent: Number(metrics.fullDayEquivalent.toFixed(4)),
        reallocatedAnnualHours: Number((comparison.reallocated.annualMinutes / 60).toFixed(2)),
      },
    },
    null,
    2,
  );
}

export function parseAndValidateJsonImport(rawText) {
  if (typeof rawText !== 'string' || rawText.length > 200000) {
    return { ok: false, error: 'File is empty or too large.' };
  }
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid JSON structure.' };
    }
    const candidate =
      parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : parsed;
    if (candidate.schemaVersion !== undefined && candidate.schemaVersion !== SCHEMA_VERSION)
      return { ok: false, error: 'Unsupported configuration version.' };
    if (!(
      typeof candidate.dailyMinutes === 'number' ||
      Array.isArray(candidate.goals) ||
      Array.isArray(candidate.categories)
    )) {
      return { ok: false, error: 'JSON does not match the TIMELEAK configuration schema.' };
    }
    return { ok: true, state: sanitizeState(candidate), error: null };
  } catch {
    return { ok: false, error: 'Could not parse JSON file.' };
  }
}

export function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function renderReportPngDataUrl({
  state,
  metrics,
  comparison,
  horizonLabel,
  goalAvailableMinutes,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const { locale, unitFormat, reportTitle } = state.appearance;
  const theme = getComputedStyle(document.documentElement);
  const color = (token) => theme.getPropertyValue('--' + token).trim();
  const bg = color('bg');
  const surface = color('surface');
  const border = color('border');
  const text = color('text');
  const muted = color('text-muted');
  const signal = color('signal');

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 675);

  // Subtle top bar
  ctx.fillStyle = signal;
  ctx.fillRect(56, 46, 36, 4);

  ctx.fillStyle = text;
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('TIMELEAK', 104, 55);

  ctx.fillStyle = muted;
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('ILLUSTRATIVE ESTIMATE · LOCAL CALCULATION', 790, 55, 354);

  // Title
  ctx.fillStyle = text;
  ctx.font = '700 36px system-ui, sans-serif';
  ctx.fillText(reportTitle || 'My TIMELEAK Snapshot', 56, 114, 1088);

  ctx.fillStyle = muted;
  ctx.font = '400 18px system-ui, sans-serif';
  ctx.fillText(
    `Daily estimate: ${formatDuration(metrics.dailyMinutes, { unitFormat, locale })} · ${
      metrics.activeDays
    } days/week · Horizon: ${horizonLabel}`,
    56,
    148,
  );

  // Three metric panels
  const cards = [
    {
      label: 'ANNUAL AT CURRENT RATE',
      value: `${formatHours(metrics.annualMinutes, { locale })} h`,
      sub: `${formatDays(metrics.fullDayEquivalent, { locale })} equivalent 24h days`,
      highlight: false,
    },
    {
      label: 'AWAKE DAY SHARE',
      value: formatPercent(metrics.awakeSharePercent, { locale }),
      sub: `of ${formatDuration(metrics.awakeMinutes, { unitFormat, locale })} awake`,
      highlight: false,
    },
    {
      label: `WHAT-IF (-${formatDuration(comparison.reductionMinutes, {
        unitFormat,
        locale,
      })}/DAY)`,
      value: `${formatHours(comparison.reallocated.annualMinutes, { locale })} h/yr`,
      sub: `${formatHours(comparison.reallocated.horizonMinutes, { locale })} h over horizon`,
      highlight: true,
    },
  ];

  cards.forEach((c, i) => {
    const x = 56 + i * 372;
    const y = 188;
    const w = 344;
    const h = 166;
    ctx.fillStyle = surface;
    ctx.strokeStyle = c.highlight ? signal : border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = muted;
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText(c.label, x + 24, y + 38);

    ctx.fillStyle = c.highlight ? signal : text;
    ctx.font = '700 44px system-ui, sans-serif';
    ctx.fillText(c.value, x + 24, y + 98);

    ctx.fillStyle = muted;
    ctx.font = '400 16px system-ui, sans-serif';
    ctx.fillText(c.sub, x + 24, y + 136);
  });

  // Goal illustrations panel
  ctx.fillStyle = surface;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(56, 384, 1088, 194, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = muted;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText(
    `${
      state.goalViewMode === 'allocation' ? 'ALLOCATED GOALS' : 'SEPARATE GOAL ILLUSTRATIONS'
    } (FROM ${formatHours(goalAvailableMinutes, { locale })} HOURS)`,
    80,
    420,
  );

  const equivalents = reportGoals(state, goalAvailableMinutes);
  const topGoals = state.goals.slice(0, 4);
  topGoals.forEach((g, idx) => {
    const gx = 80 + idx * 265;
    const eq = equivalents[idx];
    const unit = pluralize(eq.wholeUnits, g.singularUnit, g.pluralUnit);

    ctx.fillStyle = signal;
    ctx.font = '700 30px system-ui, sans-serif';
    ctx.fillText(`${eq.wholeUnits}`, gx, 480);

    ctx.fillStyle = text;
    ctx.font = '600 15px system-ui, sans-serif';
    const goalLabel = g.name.length > 26 ? `${g.name.slice(0, 25)}…` : g.name;
    ctx.fillText(goalLabel, gx, 512);

    ctx.fillStyle = muted;
    ctx.font = '400 14px system-ui, sans-serif';
    ctx.fillText(`${unit} (${(eq.remainderMinutes / 60).toFixed(1)}h rem.)`, gx, 538);
  });

  // Footer
  ctx.fillStyle = muted;
  ctx.font = '400 13px system-ui, sans-serif';
  ctx.fillText(
    'Arithmetic based on 365 days/year and constant-rate user estimates. Not a prediction or device measurement.',
    56,
    628,
  );

  ctx.fillStyle = text;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('RHLIVERSE', 1030, 628);

  return canvas.toDataURL('image/png');
}

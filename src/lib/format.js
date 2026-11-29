import { MINUTES_PER_HOUR, normalizeFinite } from './calculations.js';

export const SUPPORTED_LOCALES = [
  { id: 'en-US', label: 'English (US)' },
  { id: 'en-GB', label: 'English (UK)' },
  { id: 'de-DE', label: 'Deutsch (DE)' },
  { id: 'fr-FR', label: 'Français (FR)' },
];

const formatters = new Map();

export function formatNumber(value, { locale = 'en-US', maximumFractionDigits = 0 } = {}) {
  const safe = normalizeFinite(Number(value), 0);
  const language = SUPPORTED_LOCALES.some((option) => option.id === locale) ? locale : 'en-US';
  const digits = Math.min(20, Math.max(0, Math.trunc(normalizeFinite(maximumFractionDigits))));
  const key = language + '/' + digits;
  if (!formatters.has(key))
    formatters.set(key, new Intl.NumberFormat(language, { maximumFractionDigits: digits }));
  return formatters.get(key).format(safe);
}

export function formatHours(minutes, { locale = 'en-US', maximumFractionDigits = 0 } = {}) {
  const hours = normalizeFinite((Number(minutes) || 0) / MINUTES_PER_HOUR, 0);
  return formatNumber(hours, { locale, maximumFractionDigits });
}

export function formatDuration(minutes, { unitFormat = 'hm', locale = 'en-US' } = {}) {
  const totalMins = Math.max(0, Math.round(normalizeFinite(Number(minutes), 0)));
  if (unitFormat === 'decimal') {
    const hours = normalizeFinite(totalMins / MINUTES_PER_HOUR, 0);
    return `${formatNumber(hours, { locale, maximumFractionDigits: 1 })}h`;
  }
  const h = Math.floor(totalMins / MINUTES_PER_HOUR);
  const m = totalMins % MINUTES_PER_HOUR;
  const paddedM = String(m).padStart(2, '0');
  return `${formatNumber(h, { locale })}h ${paddedM}m`;
}

export function formatDays(days, { locale = 'en-US', maximumFractionDigits = 1 } = {}) {
  const safe = normalizeFinite(Number(days), 0);
  return formatNumber(safe, { locale, maximumFractionDigits });
}

export function formatPercent(percent, { locale = 'en-US', maximumFractionDigits = 0 } = {}) {
  if (percent === null || percent === undefined || !Number.isFinite(percent)) {
    return '—';
  }
  return `${formatNumber(percent, { locale, maximumFractionDigits })}%`;
}

export function pluralize(count, singular, plural) {
  const safe = normalizeFinite(Number(count), 0);
  return safe === 1 ? singular : plural;
}

export function formatHorizonLabel(horizonPreset, customYears, planningActive, planningYears) {
  if (planningActive) {
    const y = formatNumber(planningYears, { maximumFractionDigits: 1 });
    return `${y} ${pluralize(planningYears, 'year', 'years')} (planning horizon)`;
  }
  switch (horizonPreset) {
    case 'week':
      return '1 week';
    case 'month':
      return '1 month';
    case 'year':
      return '1 year';
    case '5years':
      return '5 years';
    case 'custom': {
      const y = formatNumber(customYears, { maximumFractionDigits: 0 });
      return `${y} ${pluralize(customYears, 'year', 'years')}`;
    }
    default:
      return '1 year';
  }
}

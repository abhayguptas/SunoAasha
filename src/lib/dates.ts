import { addDays, format, isValid, parseISO, subDays, subMonths } from 'date-fns';
import type { Lang } from '../types';

export function getTodayIso(now = new Date()): string {
  return format(now, 'yyyy-MM-dd');
}

export function parseIsoDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return null;
  }
  const parsed = parseISO(iso);
  return isValid(parsed) ? parsed : null;
}

export function offsetIsoDays(baseIso: string, deltaDays: number): string {
  const date = parseIsoDate(baseIso);
  if (!date) return baseIso;
  return format(addDays(date, deltaDays), 'yyyy-MM-dd');
}

export function deriveDobIso(
  todayIso: string,
  ageDays: number | null | undefined,
  ageMonths: number | null | undefined,
): string | undefined {
  const base = parseIsoDate(todayIso);
  if (!base) return undefined;
  if (typeof ageDays === 'number' && Number.isFinite(ageDays) && ageDays >= 0) {
    return format(subDays(base, Math.round(ageDays)), 'yyyy-MM-dd');
  }
  if (typeof ageMonths === 'number' && Number.isFinite(ageMonths) && ageMonths >= 0) {
    return format(subMonths(base, Math.round(ageMonths)), 'yyyy-MM-dd');
  }
  return undefined;
}

export function formatDisplayDate(iso: string, lang: Lang): string {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  const locale = lang === 'hi' ? 'hi-IN' : 'en-IN';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

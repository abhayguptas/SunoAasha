import { differenceInCalendarDays, differenceInMonths } from 'date-fns';
import { NEWBORN_MAX_DAYS } from '../../lib/constants';
import { parseIsoDate } from '../../lib/dates';
import { t } from '../../lib/i18n';
import type { Lang, VisitRecord } from '../../types';

export function formatAgeSummary(
  dobIso: string | undefined,
  todayIso: string,
  lang: Lang,
): string | null {
  if (!dobIso) return null;
  const dob = parseIsoDate(dobIso);
  const today = parseIsoDate(todayIso);
  if (!dob || !today) return null;

  const copy = t(lang);
  const days = differenceInCalendarDays(today, dob);
  if (days < 0) return null;
  if (days <= NEWBORN_MAX_DAYS) {
    return `${days} ${copy.daysUnit}`;
  }
  const months = differenceInMonths(today, dob);
  if (months < 1) {
    return `${days} ${copy.daysUnit}`;
  }
  return `${months} ${copy.monthsUnit}`;
}

export function formatPersonSummary(record: VisitRecord, todayIso: string, lang: Lang): string {
  const copy = t(lang);
  const typeLabel = copy.personTypes[record.personType];
  const age = formatAgeSummary(record.dob, todayIso, lang);
  if (age) {
    return `${typeLabel}, ${age}`;
  }
  if (!record.personName || record.personName === record.householdName) {
    return typeLabel;
  }
  if (record.personName.startsWith(typeLabel)) {
    return record.personName;
  }
  return `${typeLabel} (${record.personName})`;
}

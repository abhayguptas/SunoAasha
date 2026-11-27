import { formatPersonSummary } from '../../domain/asha/fields';
import { formatDisplayDate } from '../../lib/dates';
import { t } from '../../lib/i18n';
import type { Lang, VisitRecord } from '../../types';
import type { FlagCode } from './checks';

export function buildReadBackText(
  record: VisitRecord,
  flags: FlagCode[],
  todayIso: string,
  lang: Lang,
): string {
  const copy = t(lang);
  const parts: string[] = [
    copy.heard,
    `${copy.fields.visit_date}: ${formatDisplayDate(record.visitDate, lang)}`,
    `${copy.fields.household_name}: ${record.householdName}`,
    `${copy.fields.person_name}: ${formatPersonSummary(record, todayIso, lang)}`,
  ];

  if (typeof record.weightKg === 'number') {
    parts.push(`${copy.fields.weight}: ${record.weightKg} ${copy.kgUnit}`);
  }
  if (record.notes) {
    parts.push(`${copy.fields.notes}: ${record.notes}`);
  }
  if (flags.length > 0) {
    parts.push(copy.flagMessages[flags[0] ?? 'weight']);
  }

  return parts.join('. ');
}

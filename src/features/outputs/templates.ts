import { formatAgeSummary, formatPersonSummary } from '../../domain/asha/fields';
import { formatDisplayDate } from '../../lib/dates';
import { t } from '../../lib/i18n';
import type { FollowUp, Lang, VisitRecord } from '../../types';

export function buildAppEntryText(record: VisitRecord, todayIso: string, lang: Lang): string {
  const copy = t(lang);
  const dateLabel = formatDisplayDate(record.visitDate, lang);
  const personSummary = formatPersonSummary(record, todayIso, lang);
  const weightText =
    typeof record.weightKg === 'number' ? `${record.weightKg} ${copy.kgUnit}` : copy.notSpecified;

  const lines = [
    `${copy.fields.visit_date}: ${dateLabel}`,
    `${copy.fields.household_name}: ${record.householdName}`,
    `${copy.fields.person_name}: ${personSummary}`,
    `${copy.fields.weight}: ${weightText}`,
    `${copy.fields.notes}: ${record.notes ?? copy.notSpecified}`,
  ];
  return lines.join('\n');
}

export function buildRegisterLine(
  record: VisitRecord,
  nextFollowUp: FollowUp | undefined,
  todayIso: string,
  lang: Lang,
): string {
  const copy = t(lang);
  const dateText = formatDisplayDate(record.visitDate, lang);
  const personSummary = formatPersonSummary(record, todayIso, lang);
  const typeText = record.visitType ?? copy.personTypes[record.personType];
  const weightText =
    typeof record.weightKg === 'number' ? `${record.weightKg} ${copy.kgUnit}` : '-';
  const notesText = record.notes ?? '-';
  const nextText = nextFollowUp
    ? `${nextFollowUp.label} (${formatDisplayDate(nextFollowUp.dueDate, lang)})`
    : '-';

  return [
    dateText,
    record.householdName,
    personSummary,
    typeText,
    weightText,
    notesText,
    nextText,
  ].join(' | ');
}

export function buildWhatsAppMessage(
  record: VisitRecord,
  nextFollowUp: FollowUp | undefined,
  todayIso: string,
  lang: Lang,
): string {
  const copy = t(lang);
  const dateText = formatDisplayDate(record.visitDate, lang);
  const typeLabel = copy.personTypes[record.personType];
  const ageText = formatAgeSummary(record.dob, todayIso, lang);
  const personDetail = ageText ?? record.personName;

  if (lang === 'hi') {
    const lines = [
      `आज की विज़िट (${dateText})`,
      `परिवार: ${record.householdName}`,
      `${typeLabel}: ${personDetail}`,
    ];
    if (typeof record.weightKg === 'number') {
      lines.push(`वज़न: ${record.weightKg} किलो`);
    }
    if (nextFollowUp) {
      lines.push(
        `अगली विज़िट: ${nextFollowUp.label} (${formatDisplayDate(nextFollowUp.dueDate, lang)})`,
      );
    }
    if (record.notes) {
      lines.push(`नोट: ${record.notes}`);
    }
    return lines.join('\n');
  }

  const lines = [
    `Today's visit (${dateText})`,
    `Household: ${record.householdName}`,
    `${typeLabel}: ${personDetail}`,
  ];
  if (typeof record.weightKg === 'number') {
    lines.push(`Weight: ${record.weightKg} kg`);
  }
  if (nextFollowUp) {
    lines.push(
      `Next visit: ${nextFollowUp.label} (${formatDisplayDate(nextFollowUp.dueDate, lang)})`,
    );
  }
  if (record.notes) {
    lines.push(`Notes: ${record.notes}`);
  }
  return lines.join('\n');
}

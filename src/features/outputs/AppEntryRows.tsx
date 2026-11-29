import { formatAgeSummary, formatPersonSummary } from '../../domain/asha/fields';
import { formatDisplayDate } from '../../lib/dates';
import { t } from '../../lib/i18n';
import type { Lang, VisitRecord } from '../../types';

interface AppEntryRowsProps {
  record: VisitRecord;
  todayIso: string;
  lang: Lang;
}

export function AppEntryRows({ record, todayIso, lang }: AppEntryRowsProps) {
  const copy = t(lang);
  const ageLabel = formatAgeSummary(record.dob, todayIso, lang);
  const weightLabel =
    typeof record.weightKg === 'number' ? `${record.weightKg} ${copy.kgUnit}` : copy.notSpecified;
  const statusLabel = record.notes ?? copy.deliveryTypes[record.deliveryType ?? 'institutional'];

  const rows: { label: string; value: string }[] = [
    { label: copy.fields.visit_date, value: formatDisplayDate(record.visitDate, lang) },
    { label: copy.fields.household_name, value: record.householdName },
    { label: copy.fields.person_name, value: formatPersonSummary(record, todayIso, lang) },
    ...(ageLabel ? [{ label: copy.fields.age, value: ageLabel }] : []),
    { label: copy.fields.weight, value: weightLabel },
    { label: copy.fields.status, value: statusLabel },
  ];

  return (
    <dl className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-[0.875rem] font-medium text-[var(--ink-muted)]">
            {row.label}
          </dt>
          <dd className="tabular-nums text-end text-[0.9375rem] font-semibold text-[var(--ink)]">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

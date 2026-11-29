import { useState } from 'react';
import { formatPersonSummary } from '../../domain/asha/fields';
import { formatDisplayDate } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import type { PersonType, VisitRecord } from '../../types';
import type { FlagCode } from './checks';
import { InlineEditSave, RecordRow } from './RecordRow';

interface RecordFieldsListProps {
  record: VisitRecord;
  flags: FlagCode[];
  todayIso: string;
  onChange: (next: VisitRecord) => void;
}

export function RecordFieldsList({ record, flags, todayIso, onChange }: RecordFieldsListProps) {
  const { state } = useAppState();
  const copy = t(state.lang);

  const [visitDateDraft, setVisitDateDraft] = useState(record.visitDate);
  const [householdDraft, setHouseholdDraft] = useState(record.householdName);
  const [personTypeDraft, setPersonTypeDraft] = useState<PersonType>(record.personType);
  const [dobDraft, setDobDraft] = useState(record.dob ?? '');
  const [weightDraft, setWeightDraft] = useState(
    record.weightKg !== undefined ? String(record.weightKg) : '',
  );
  const [notesDraft, setNotesDraft] = useState(record.notes ?? '');

  const inputClass =
    'min-h-[48px] w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--paper)] px-3.5 py-2.5 text-[1rem] text-[var(--ink)] focus:border-[var(--teal)] focus:bg-[var(--surface)] focus:outline-none';

  return (
    <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
      <RecordRow
        id="visit-date"
        label={copy.fields.visit_date}
        displayValue={formatDisplayDate(record.visitDate, state.lang)}
        flagged={flags.includes('visit_date_future')}
        renderEditor={(done) => (
          <>
            <input
              type="date"
              aria-label={copy.fields.visit_date}
              value={visitDateDraft}
              onChange={(e) => {
                setVisitDateDraft(e.target.value);
              }}
              className={inputClass}
            />
            <InlineEditSave
              onSave={() => {
                if (visitDateDraft) onChange({ ...record, visitDate: visitDateDraft });
                done();
              }}
            />
          </>
        )}
      />

      <RecordRow
        id="household"
        label={copy.fields.household_name}
        displayValue={record.householdName}
        renderEditor={(done) => (
          <>
            <input
              type="text"
              aria-label={copy.fields.household_name}
              value={householdDraft}
              onChange={(e) => {
                setHouseholdDraft(e.target.value);
              }}
              className={inputClass}
            />
            <InlineEditSave
              onSave={() => {
                if (householdDraft.trim()) {
                  onChange({ ...record, householdName: householdDraft.trim() });
                }
                done();
              }}
            />
          </>
        )}
      />

      <RecordRow
        id="person"
        label={copy.fields.person_name}
        displayValue={formatPersonSummary(record, todayIso, state.lang)}
        flagged={flags.includes('dob_future') || flags.includes('child_age_over_5')}
        renderEditor={(done) => (
          <>
            <select
              aria-label={copy.fields.person_type}
              value={personTypeDraft}
              onChange={(e) => {
                setPersonTypeDraft(e.target.value as PersonType);
              }}
              className={inputClass}
            >
              {(['newborn', 'child', 'pregnant_woman', 'other'] as const).map((pt) => (
                <option key={pt} value={pt}>
                  {copy.personTypes[pt]}
                </option>
              ))}
            </select>
            <input
              type="date"
              aria-label={copy.fields.dob}
              value={dobDraft}
              onChange={(e) => {
                setDobDraft(e.target.value);
              }}
              className={inputClass}
            />
            <InlineEditSave
              onSave={() => {
                onChange({ ...record, personType: personTypeDraft, dob: dobDraft || undefined });
                done();
              }}
            />
          </>
        )}
      />

      <RecordRow
        id="weight"
        label={copy.fields.weight}
        displayValue={
          typeof record.weightKg === 'number'
            ? `${record.weightKg} ${copy.kgUnit}`
            : copy.notSpecified
        }
        flagged={flags.includes('weight')}
        renderEditor={(done) => (
          <>
            <input
              type="number"
              step="0.1"
              min="0"
              aria-label={copy.fields.weight}
              value={weightDraft}
              onChange={(e) => {
                setWeightDraft(e.target.value);
              }}
              className={inputClass}
            />
            <InlineEditSave
              onSave={() => {
                const parsed = Number(weightDraft);
                onChange({
                  ...record,
                  weightKg: weightDraft.trim() && Number.isFinite(parsed) ? parsed : undefined,
                });
                done();
              }}
            />
          </>
        )}
      />

      <RecordRow
        id="notes"
        label={copy.fields.notes}
        displayValue={record.notes ?? copy.notSpecified}
        renderEditor={(done) => (
          <>
            <textarea
              rows={2}
              aria-label={copy.fields.notes}
              value={notesDraft}
              onChange={(e) => {
                setNotesDraft(e.target.value);
              }}
              className={inputClass}
            />
            <InlineEditSave
              onSave={() => {
                onChange({ ...record, notes: notesDraft.trim() || undefined });
                done();
              }}
            />
          </>
        )}
      />
    </div>
  );
}

import { subYears } from 'date-fns';
import { MAX_CHILD_AGE_YEARS, MAX_WEIGHT_KG, MIN_WEIGHT_KG } from '../../lib/constants';
import { parseIsoDate } from '../../lib/dates';
import type { VisitRecord } from '../../types';

export type FlagCode = 'weight' | 'visit_date_future' | 'dob_future' | 'child_age_over_5';

export function checkVisitRecord(record: VisitRecord, todayIso: string): FlagCode[] {
  const flags: FlagCode[] = [];
  const today = parseIsoDate(todayIso);

  if (
    (record.personType === 'newborn' || record.personType === 'child') &&
    typeof record.weightKg === 'number' &&
    (record.weightKg < MIN_WEIGHT_KG || record.weightKg > MAX_WEIGHT_KG)
  ) {
    flags.push('weight');
  }

  if (record.visitDate > todayIso) {
    flags.push('visit_date_future');
  }

  if (record.dob) {
    if (record.dob > todayIso) {
      flags.push('dob_future');
    } else if (today && (record.personType === 'newborn' || record.personType === 'child')) {
      const dob = parseIsoDate(record.dob);
      const fiveYearsAgo = subYears(today, MAX_CHILD_AGE_YEARS);
      if (dob && dob < fiveYearsAgo) {
        flags.push('child_age_over_5');
      }
    }
  }

  return flags;
}

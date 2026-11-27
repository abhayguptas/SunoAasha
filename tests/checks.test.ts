import { describe, expect, it } from 'vitest';
import { checkVisitRecord } from '../src/features/review/checks';
import type { VisitRecord } from '../src/types';

const TODAY = '2026-11-27';

function baseRecord(overrides: Partial<VisitRecord> = {}): VisitRecord {
  return {
    id: 'test-1',
    visitDate: TODAY,
    householdName: 'Geeta',
    personType: 'newborn',
    personName: 'Baby (Geeta)',
    dob: '2026-11-24',
    weightKg: 2.9,
    flags: [],
    ...overrides,
  };
}

describe('input error checks', () => {
  it('passes valid newborn weight and dates with zero flags', () => {
    expect(checkVisitRecord(baseRecord(), TODAY)).toEqual([]);
  });

  it('flags implausible newborn weight below 0.5 kg or above 25 kg (Demo 4: 70 kg)', () => {
    expect(checkVisitRecord(baseRecord({ weightKg: 0.4 }), TODAY)).toEqual(['weight']);
    expect(checkVisitRecord(baseRecord({ weightKg: 70 }), TODAY)).toEqual(['weight']);
  });

  it('flags future visit date and future DOB', () => {
    expect(checkVisitRecord(baseRecord({ visitDate: '2026-11-28' }), TODAY)).toEqual([
      'visit_date_future',
    ]);
    expect(checkVisitRecord(baseRecord({ dob: '2026-12-01' }), TODAY)).toEqual(['dob_future']);
  });

  it('flags child age above 5 years', () => {
    expect(
      checkVisitRecord(baseRecord({ personType: 'child', dob: '2020-01-01', weightKg: 18 }), TODAY),
    ).toEqual(['child_age_over_5']);
  });
});

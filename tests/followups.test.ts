import { describe, expect, it } from 'vitest';
import { createDemoSeed } from '../src/data/demo';
import { generateFollowUpsForRecord, groupFollowUps } from '../src/domain/asha/followups';
import { computeScheduleMilestones } from '../src/domain/asha/schedules';
import type { VisitRecord } from '../src/types';

const TODAY = '2026-11-27';

describe('ASHA schedules and follow-ups', () => {
  it('computes HBNC institutional vs home delivery days accurately', () => {
    const inst = computeScheduleMilestones('2026-11-01', 'institutional', 'en').filter(
      (m) => m.kind === 'HBNC',
    );
    expect(inst.map((m) => m.dueDate)).toEqual([
      '2026-11-04',
      '2026-11-08',
      '2026-11-15',
      '2026-11-22',
      '2026-11-29',
      '2026-12-13',
    ]);

    const home = computeScheduleMilestones('2026-11-01', 'home', 'en').filter(
      (m) => m.kind === 'HBNC',
    );
    expect(home[0]?.dueDate).toBe('2026-11-02');
    expect(home).toHaveLength(7);
  });

  it('computes HBYC calendar months and national vaccines accurately', () => {
    const all = computeScheduleMilestones('2026-01-31', 'institutional', 'en');
    const hbyc = all.filter((m) => m.kind === 'HBYC');
    expect(hbyc.map((m) => m.dueDate)).toEqual([
      '2026-04-30',
      '2026-07-31',
      '2026-10-31',
      '2027-01-31',
      '2027-04-30',
    ]);

    const vax = all.filter((m) => m.kind === 'VACCINE');
    expect(vax.map((m) => m.idSuffix)).toEqual([
      'vax-birth',
      'vax-6w',
      'vax-10w',
      'vax-14w',
      'vax-9m',
      'vax-16m',
    ]);
    expect(vax[2]?.dueDate).toBe('2026-04-11'); // 10 weeks = 70 days
  });

  it('caps overdue lookback at 180 days and shows next 3 upcoming', () => {
    const oldChild: VisitRecord = {
      id: 'child-old',
      visitDate: TODAY,
      householdName: 'Asha',
      personType: 'child',
      personName: 'Child (Asha)',
      dob: '2026-01-01', // > 180 days ago for birth dose
      flags: [],
    };
    const items = generateFollowUpsForRecord(oldChild, TODAY, 'en');
    expect(items.some((i) => i.id.endsWith('vax-birth'))).toBe(false);
    const upcoming = items.filter((i) => i.dueDate >= TODAY);
    expect(upcoming.length).toBeLessThanOrEqual(3);
  });

  it('seeds 3 synthetic households so Overdue, This week, and Later all show', () => {
    const seeded = createDemoSeed(TODAY, 'hi');
    expect(seeded.records).toHaveLength(3);
    const grouped = groupFollowUps(seeded.followUps, TODAY);
    expect(grouped.overdue.length).toBeGreaterThan(0);
    expect(grouped.this_week.length).toBeGreaterThan(0);
    expect(grouped.later.length).toBeGreaterThan(0);
  });
});

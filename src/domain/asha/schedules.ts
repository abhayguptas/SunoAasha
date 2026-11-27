/*
 * Official schedule sources (simplified for ASHA follow-up reminders; never clinical advice):
 * - MoHFW National Immunization Schedule PDF:
 *   https://www.mohfw.gov.in/sites/default/files/National%20Immunization%20Schedule.pdf
 * - NHM ASHA Incentives & Home Visit Schedules PDF:
 *   https://www.nhm.gov.in/New-Update-2025-26/ASHA-incentive/ASHA%20Incentives.pdf
 */

import { addDays, addMonths, format } from 'date-fns';
import { HBNC_HOME_DAYS, HBNC_INSTITUTIONAL_DAYS, HBYC_MONTHS } from '../../lib/constants';
import { parseIsoDate } from '../../lib/dates';
import type { DeliveryType, FollowUp, Lang } from '../../types';

interface MilestoneSpec {
  idSuffix: string;
  kind: FollowUp['kind'];
  offsetUnit: 'days' | 'months';
  offsetValue: number;
  labelHi: string;
  labelEn: string;
}

const VACCINE_MILESTONES: readonly MilestoneSpec[] = [
  {
    idSuffix: 'vax-birth',
    kind: 'VACCINE',
    offsetUnit: 'days',
    offsetValue: 0,
    labelHi: 'जन्म टीका: BCG, OPV-0, हेपेटाइटिस B',
    labelEn: 'Birth: BCG, OPV-0, Hepatitis B birth dose',
  },
  {
    idSuffix: 'vax-6w',
    kind: 'VACCINE',
    offsetUnit: 'days',
    offsetValue: 42,
    labelHi: '6 सप्ताह: OPV-1, पेंटावेलेंट-1, रोटा-1, fIPV-1, PCV-1',
    labelEn: '6 weeks: OPV-1, Pentavalent-1, Rota-1, fIPV-1, PCV-1',
  },
  {
    idSuffix: 'vax-10w',
    kind: 'VACCINE',
    offsetUnit: 'days',
    offsetValue: 70,
    labelHi: '10 सप्ताह: OPV-2, पेंटावेलेंट-2, रोटा-2',
    labelEn: '10 weeks: OPV-2, Pentavalent-2, Rota-2',
  },
  {
    idSuffix: 'vax-14w',
    kind: 'VACCINE',
    offsetUnit: 'days',
    offsetValue: 98,
    labelHi: '14 सप्ताह: OPV-3, पेंटावेलेंट-3, fIPV-2, रोटा-3, PCV-2',
    labelEn: '14 weeks: OPV-3, Pentavalent-3, fIPV-2, Rota-3, PCV-2',
  },
  {
    idSuffix: 'vax-9m',
    kind: 'VACCINE',
    offsetUnit: 'months',
    offsetValue: 9,
    labelHi: '9 माह (9–12 माह): MR-1, JE-1 (प्रभावित क्षेत्र), PCV बूस्टर',
    labelEn: '9 months (9–12m): MR-1, JE-1 (endemic areas), PCV booster',
  },
  {
    idSuffix: 'vax-16m',
    kind: 'VACCINE',
    offsetUnit: 'months',
    offsetValue: 16,
    labelHi: '16 माह (16–24 माह): MR-2, JE-2 (प्रभावित क्षेत्र), DPT बूस्टर-1, OPV बूस्टर',
    labelEn: '16 months (16–24m): MR-2, JE-2 (endemic areas), DPT booster-1, OPV booster',
  },
];

export function computeScheduleMilestones(
  dobIso: string,
  deliveryType: DeliveryType = 'institutional',
  lang: Lang = 'hi',
): { idSuffix: string; kind: FollowUp['kind']; label: string; dueDate: string }[] {
  const dob = parseIsoDate(dobIso);
  if (!dob) return [];

  const hbncDays = deliveryType === 'home' ? HBNC_HOME_DAYS : HBNC_INSTITUTIONAL_DAYS;
  const items: { idSuffix: string; kind: FollowUp['kind']; label: string; dueDate: string }[] = [];

  for (const day of hbncDays) {
    items.push({
      idSuffix: `hbnc-${day}`,
      kind: 'HBNC',
      label: lang === 'hi' ? `नवजात विज़िट (दिन ${day})` : `Day ${day} newborn visit`,
      dueDate: format(addDays(dob, day), 'yyyy-MM-dd'),
    });
  }

  for (const month of HBYC_MONTHS) {
    items.push({
      idSuffix: `hbyc-${month}`,
      kind: 'HBYC',
      label: lang === 'hi' ? `बाल विज़िट (${month} माह)` : `${month} months child visit`,
      dueDate: format(addMonths(dob, month), 'yyyy-MM-dd'),
    });
  }

  for (const vax of VACCINE_MILESTONES) {
    const due =
      vax.offsetUnit === 'days' ? addDays(dob, vax.offsetValue) : addMonths(dob, vax.offsetValue);
    items.push({
      idSuffix: vax.idSuffix,
      kind: vax.kind,
      label: lang === 'hi' ? vax.labelHi : vax.labelEn,
      dueDate: format(due, 'yyyy-MM-dd'),
    });
  }

  return items.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

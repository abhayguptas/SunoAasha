import { format, subDays, subMonths } from 'date-fns';
import { generateFollowUpsForRecord } from '../domain/asha/followups';
import { parseIsoDate } from '../lib/dates';
import type { FollowUp, Lang, VisitRecord } from '../types';

export const DEMO_UTTERANCES: readonly [string, string, string, string] = [
  'आज सुनीता देवी के घर गई थी। बच्चा तीन दिन का है, वज़न दो किलो नौ सौ ग्राम, दूध पी रहा है, माँ ठीक हैं।',
  'Kal Rekha ke ghar gayi thi, uski beti paanch mahine ki hai, wajan chhe kilo do sau gram.',
  'Aaj Meena ke yahan gayi, bachcha das hafte ka hai.',
  'Aaj Geeta ke ghar, bachcha teen din ka, wajan sattar kilo.',
];

export function createDemoSeed(
  todayIso: string,
  lang: Lang,
): { records: VisitRecord[]; followUps: FollowUp[] } {
  const base = parseIsoDate(todayIso) ?? new Date();
  const iso = (d: Date) => format(d, 'yyyy-MM-dd');

  const newbornDob = iso(subDays(base, 3));
  const tenWeekDob = iso(subDays(base, 70));
  const fiveMonthDob = iso(subMonths(base, 5));

  const records: VisitRecord[] = [
    {
      id: 'demo-seed-newborn',
      visitDate: todayIso,
      householdName: lang === 'hi' ? 'सुमन देवी' : 'Suman Devi',
      personType: 'newborn',
      personName: lang === 'hi' ? 'सुमन देवी (नवजात)' : 'Baby (Suman Devi)',
      dob: newbornDob,
      deliveryType: 'institutional',
      weightKg: 2.9,
      visitType: 'HBNC',
      flags: [],
      startedAt: 1000,
      confirmedAt: 13000,
    },
    {
      id: 'demo-seed-10w',
      visitDate: iso(subDays(base, 1)),
      householdName: lang === 'hi' ? 'कविता देवी' : 'Kavita Devi',
      personType: 'child',
      personName: lang === 'hi' ? 'कविता का बच्चा (10 सप्ताह)' : 'Infant (Kavita)',
      dob: tenWeekDob,
      weightKg: 5.1,
      visitType: 'immunisation',
      flags: [],
      startedAt: 1000,
      confirmedAt: 15000,
    },
    {
      id: 'demo-seed-5m',
      visitDate: iso(subDays(base, 2)),
      householdName: lang === 'hi' ? 'पूजा शर्मा' : 'Pooja Sharma',
      personType: 'child',
      personName: lang === 'hi' ? 'पूजा की बेटी (5 माह)' : 'Child (Pooja)',
      dob: fiveMonthDob,
      weightKg: 6.4,
      visitType: 'HBYC',
      flags: [],
      startedAt: 1000,
      confirmedAt: 16000,
    },
  ];

  const earlierNewbornDone = new Set<string>();
  const earlier10wDone = new Set<string>([
    'hbnc-1',
    'hbnc-3',
    'hbnc-7',
    'hbnc-14',
    'hbnc-21',
    'hbnc-28',
    'hbnc-42',
    'vax-birth',
  ]);
  const earlier5mDone = new Set<string>([...earlier10wDone, 'vax-6w', 'vax-10w', 'hbyc-3']);

  const r0 = records[0];
  const r1 = records[1];
  const r2 = records[2];
  const followUps: FollowUp[] = [
    ...(r0 ? generateFollowUpsForRecord(r0, todayIso, lang, earlierNewbornDone) : []),
    ...(r1 ? generateFollowUpsForRecord(r1, todayIso, lang, earlier10wDone) : []),
    ...(r2 ? generateFollowUpsForRecord(r2, todayIso, lang, earlier5mDone) : []),
  ];

  return { records, followUps };
}

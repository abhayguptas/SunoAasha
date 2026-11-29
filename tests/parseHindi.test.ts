import { describe, expect, it } from 'vitest';
import { DEMO_UTTERANCES } from '../src/data/demo';
import { formatPersonSummary } from '../src/domain/asha/fields';
import {
  applyMissingFieldAnswer,
  buildDraftVisitRecord,
  getMissingFieldQueue,
} from '../src/features/extract/extractRecord';
import { ExtractedRecordSchema } from '../src/features/extract/schema';
import { extractWeightKg, parseHindi, parseHindiNumber } from '../src/lib/parseHindi';

const TODAY = '2026-11-27';

describe('parseHindi numbers and units', () => {
  it('parses Hindi/Hinglish weight idioms accurately', () => {
    expect(extractWeightKg('wajan do kilo nau sau gram')).toBe(2.9);
    expect(extractWeightKg('dhai kilo')).toBe(2.5);
    expect(extractWeightKg('derh kilo')).toBe(1.5);
    expect(extractWeightKg('sadhe teen kilo')).toBe(3.5);
    expect(extractWeightKg('paanch sau gram')).toBe(0.5);
    expect(extractWeightKg('4.8 kg')).toBe(4.8);
    expect(parseHindiNumber('2.9')).toBe(2.9);
    expect(parseHindiNumber('सत्तर')).toBe(70);
    expect(parseHindiNumber('पाँच')).toBe(5);
  });

  it('parses demo utterance 1 (Hindi newborn + notes)', () => {
    const parsed = parseHindi(DEMO_UTTERANCES[0], TODAY);
    expect(ExtractedRecordSchema.safeParse(parsed).success).toBe(true);
    expect(parsed.visit_date).toBe('2026-11-27');
    expect(parsed.household_name).toBe('सुनीता देवी');
    expect(parsed.person_type).toBe('newborn');
    expect(parsed.age_days).toBe(3);
    expect(parsed.weight_kg).toBe(2.9);
    expect(parsed.notes).toBe('दूध पी रहा है, माँ ठीक हैं');
    expect(getMissingFieldQueue(parsed)).toEqual([]);
  });

  it('parses demo utterance 2 (kal + child 5 months + 6.2 kg)', () => {
    const parsed = parseHindi(DEMO_UTTERANCES[1], TODAY);
    expect(parsed.visit_date).toBe('2026-11-26');
    expect(parsed.household_name).toBe('Rekha');
    expect(parsed.person_type).toBe('child');
    expect(parsed.age_months).toBe(5);
    expect(parsed.weight_kg).toBe(6.2);
    expect(getMissingFieldQueue(parsed)).toEqual([]);
  });

  it('parses demo utterance 3 (10 weeks = 70 days, missing weight)', () => {
    const parsed = parseHindi(DEMO_UTTERANCES[2], TODAY);
    expect(parsed.visit_date).toBe('2026-11-27');
    expect(parsed.household_name).toBe('Meena');
    expect(parsed.person_type).toBe('child');
    expect(parsed.age_days).toBe(70);
    expect(parsed.weight_kg).toBeNull();
    expect(getMissingFieldQueue(parsed)).toEqual(['weight']);

    const updated = applyMissingFieldAnswer(parsed, 'weight', 'चार किलो आठ सौ ग्राम', TODAY);
    expect(updated.weight_kg).toBe(4.8);
    expect(getMissingFieldQueue(updated)).toEqual([]);
  });

  it('parses demo utterance 4 (implausible 70 kg newborn weight)', () => {
    const parsed = parseHindi(DEMO_UTTERANCES[3], TODAY);
    expect(parsed.visit_date).toBe('2026-11-27');
    expect(parsed.household_name).toBe('Geeta');
    expect(parsed.person_type).toBe('newborn');
    expect(parsed.age_days).toBe(3);
    expect(parsed.weight_kg).toBe(70);
    expect(getMissingFieldQueue(parsed)).toEqual([]);

    const draft = buildDraftVisitRecord(parsed, {
      todayIso: TODAY,
      lang: 'hi',
      startedAt: 1000,
    });
    expect(draft.dob).toBe('2026-11-24');
    expect(draft.weightKg).toBe(70);
  });

  it('resolves relative dates including parson and N din pehle', () => {
    const parson = parseHindi(
      'Parson Kavita ke ghar gayi thi, bachcha 4 din ka, wajan 3 kg',
      TODAY,
    );
    expect(parson.visit_date).toBe('2026-11-25');

    const threeDaysAgo = parseHindi(
      '3 din pehle Rani ke ghar gayi thi, bachcha 2 mahine ka, wajan 5 kilo',
      TODAY,
    );
    expect(threeDaysAgo.visit_date).toBe('2026-11-24');
    expect(threeDaysAgo.age_months).toBe(2);
  });

  it('strips conversational carrier phrases on household answers and avoids double-wrapping person summary', () => {
    const base = parseHindi('आज गर्भवती महिला की विज़िट थी', TODAY);
    const updated = applyMissingFieldAnswer(
      base,
      'household_name',
      'परिवार का नाम है गुप्ता फैमिली।',
      TODAY,
    );
    expect(updated.household_name).toBe('गुप्ता फैमिली');

    const draft = buildDraftVisitRecord(updated, {
      todayIso: TODAY,
      lang: 'hi',
      startedAt: 1000,
    });
    expect(formatPersonSummary(draft, TODAY, 'hi')).toBe('गर्भवती महिला');
  });
});

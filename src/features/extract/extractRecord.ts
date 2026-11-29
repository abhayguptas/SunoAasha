import { deriveDobIso, getTodayIso } from '../../lib/dates';
import { EXTRACT_TIMEOUT_MS } from '../../lib/constants';
import { t } from '../../lib/i18n';
import {
  extractAge,
  extractVisitDate,
  extractWeightKg,
  parseHindi,
  parseHindiNumber,
} from '../../lib/parseHindi';
import type { Lang, MissingFieldKey, VisitRecord } from '../../types';
import { ExtractedRecordSchema, type ExtractedRecord } from './schema';

export interface ExtractOutcome {
  extracted: ExtractedRecord;
  usedFallback: boolean;
  llmFailed: boolean;
}

export async function extractRecordFromSpeech(
  transcript: string,
  options: {
    todayIso?: string;
    lang: Lang;
    aiAvailable: boolean;
    isOffline: boolean;
    targetField?: MissingFieldKey;
  },
): Promise<ExtractOutcome> {
  const todayIso = options.todayIso ?? getTodayIso();
  const rulesResult = parseHindi(transcript, todayIso);

  if (!options.aiAvailable || options.isOffline) {
    return { extracted: rulesResult, usedFallback: true, llmFailed: false };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => {
    controller.abort();
  }, EXTRACT_TIMEOUT_MS);

  try {
    const response = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript,
        today: todayIso,
        lang: options.lang,
        targetField: options.targetField,
      }),
      signal: controller.signal,
    });

    if (response.status === 501) {
      return { extracted: rulesResult, usedFallback: true, llmFailed: false };
    }
    if (!response.ok) {
      return { extracted: rulesResult, usedFallback: true, llmFailed: true };
    }

    const payload = (await response.json()) as unknown;
    const parsed = ExtractedRecordSchema.safeParse(payload);
    if (!parsed.success) {
      return { extracted: rulesResult, usedFallback: true, llmFailed: true };
    }

    const finalExtracted = options.targetField
      ? parsed.data
      : mergeWithRulesSafety(parsed.data, rulesResult);

    return {
      extracted: finalExtracted,
      usedFallback: false,
      llmFailed: false,
    };
  } catch {
    return { extracted: rulesResult, usedFallback: true, llmFailed: true };
  } finally {
    window.clearTimeout(timer);
  }
}

function mergeWithRulesSafety(llm: ExtractedRecord, rules: ExtractedRecord): ExtractedRecord {
  return {
    visit_date: llm.visit_date ?? rules.visit_date,
    household_name: llm.household_name ?? rules.household_name,
    person_type: llm.person_type ?? rules.person_type,
    person_name: llm.person_name ?? rules.person_name,
    dob_or_delivery_date: llm.dob_or_delivery_date ?? rules.dob_or_delivery_date,
    age_days: llm.age_days ?? rules.age_days,
    age_months: llm.age_months ?? rules.age_months,
    weight_kg: llm.weight_kg ?? rules.weight_kg,
    delivery_type: llm.delivery_type ?? rules.delivery_type,
    visit_type: llm.visit_type ?? rules.visit_type,
    notes: llm.notes,
    missing_fields: llm.missing_fields,
  };
}

export function stripEntityCarrierPhrases(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^(?:अरे|जी|हाँ|हां|देखो|सुनो|जी\s+हाँ|ok|yes|hello)\s*[,।]?\s*/i, '')
    .replace(
      /^(?:(?:इस|ये|यह)\s+)?(?:परिवार|घर|फैमिली|फेमली|माँ|मां|बच्चे|मरीज|व्यक्ति|परिवार\s+जन)\s+(?:का|की|के)\s+नाम\s+(?:है|हैं|था|थी)?\s*[:\-–]?\s*/i,
      '',
    )
    .replace(/^(?:मेरा|उनका|इनका)?\s*नाम\s+(?:है|हैं)?\s*[:\-–]?\s*/i, '')
    .replace(
      /^(?:the\s+)?(?:family|household|mother|person|patient)\s+name\s+(?:is|was)?\s*[:\-–]?\s*/i,
      '',
    )
    .replace(/^(?:parivar|ghar|family|maa)\s+(?:ka|ki)\s+naam\s+(?:hai|he|hae)?\s*/i, '')
    .replace(
      /\s+(?:के\s+घर(?:\s+गए(?:\s+थे)?)?|के\s+यहाँ|के\s+यहां|परिवार\s+है|नाम\s+है|hai|hae|है)[।.]*$/i,
      '',
    )
    .replace(/[।.]+$/g, '')
    .trim();
  return cleaned || raw.trim();
}

export function getMissingFieldQueue(
  extracted: ExtractedRecord,
  skippedFields: Set<MissingFieldKey> = new Set(),
): MissingFieldKey[] {
  const queue: MissingFieldKey[] = [];

  if (!extracted.visit_date && !skippedFields.has('visit_date')) {
    queue.push('visit_date');
  }
  if (!extracted.household_name && !extracted.person_name && !skippedFields.has('household_name')) {
    queue.push('household_name');
  }
  if (!extracted.person_type && !skippedFields.has('person_type')) {
    queue.push('person_type');
  }
  if (
    !extracted.dob_or_delivery_date &&
    extracted.age_days === null &&
    extracted.age_months === null &&
    extracted.person_type !== 'pregnant_woman' &&
    !skippedFields.has('age')
  ) {
    queue.push('age');
  }
  if (
    (extracted.person_type === 'newborn' || extracted.person_type === 'child') &&
    extracted.weight_kg === null &&
    !skippedFields.has('weight')
  ) {
    queue.push('weight');
  }

  return queue;
}

export function applyMissingFieldAnswer(
  extracted: ExtractedRecord,
  field: MissingFieldKey,
  rawAnswer: string,
  todayIso: string,
): ExtractedRecord {
  const answer = rawAnswer.trim();
  if (!answer) return extracted;

  switch (field) {
    case 'visit_date': {
      const date = extractVisitDate(answer, todayIso);
      return date ? { ...extracted, visit_date: date } : extracted;
    }
    case 'household_name':
      return { ...extracted, household_name: stripEntityCarrierPhrases(answer) };
    case 'person_name':
      return { ...extracted, person_name: stripEntityCarrierPhrases(answer) };
    case 'person_type': {
      const lower = answer.toLowerCase();
      if (/नवजात|navjat|newborn/.test(lower)) return { ...extracted, person_type: 'newborn' };
      if (/गर्भवती|garbhvati|pregnant/.test(lower)) {
        return { ...extracted, person_type: 'pregnant_woman' };
      }
      if (/बच्चा|बच्ची|बचा|बची|child|baby/.test(lower)) {
        return { ...extracted, person_type: 'child' };
      }
      return { ...extracted, person_type: 'other' };
    }
    case 'age': {
      const { ageDays, ageMonths } = extractAge(answer);
      if (ageDays !== null || ageMonths !== null) {
        return { ...extracted, age_days: ageDays, age_months: ageMonths };
      }
      const bareNum = parseHindiNumber(answer);
      return bareNum !== null ? { ...extracted, age_days: Math.round(bareNum) } : extracted;
    }
    case 'weight': {
      const fromUnit = extractWeightKg(answer);
      if (fromUnit !== null) return { ...extracted, weight_kg: fromUnit };
      const bareNum = parseHindiNumber(answer);
      return bareNum !== null ? { ...extracted, weight_kg: bareNum } : extracted;
    }
  }
}

export function buildDraftVisitRecord(
  extracted: ExtractedRecord,
  options: { todayIso: string; lang: Lang; startedAt: number },
): VisitRecord {
  const copy = t(options.lang);
  const personType = extracted.person_type ?? 'other';
  const householdName = extracted.household_name ?? extracted.person_name ?? copy.notSpecified;
  const derivedPersonLabel = extracted.person_name ?? householdName;

  const dob =
    extracted.dob_or_delivery_date ??
    deriveDobIso(options.todayIso, extracted.age_days, extracted.age_months);

  return {
    id: `visit-${Date.now()}`,
    visitDate: extracted.visit_date ?? options.todayIso,
    householdName,
    personType,
    personName: derivedPersonLabel,
    dob,
    deliveryType:
      extracted.delivery_type ?? (personType === 'newborn' ? 'institutional' : undefined),
    weightKg: extracted.weight_kg ?? undefined,
    visitType:
      extracted.visit_type ??
      (personType === 'newborn'
        ? 'HBNC'
        : personType === 'child'
          ? 'HBYC'
          : personType === 'pregnant_woman'
            ? 'ANC'
            : 'other'),
    notes: extracted.notes ?? undefined,
    flags: [],
    startedAt: options.startedAt,
  };
}

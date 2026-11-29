import { DAYS_PER_WEEK, NEWBORN_MAX_DAYS } from './constants';
import { offsetIsoDays } from './dates';
import type { ExtractedRecord } from '../features/extract/schema';

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

const NUMBER_WORDS: Record<string, number> = {
  zero: 0,
  shunya: 0,
  शून्य: 0,
  ek: 1,
  one: 1,
  एक: 1,
  do: 2,
  two: 2,
  दो: 2,
  teen: 3,
  tin: 3,
  three: 3,
  तीन: 3,
  char: 4,
  chaar: 4,
  four: 4,
  चार: 4,
  paanch: 5,
  panch: 5,
  five: 5,
  पांच: 5,
  पाँच: 5,
  chhe: 6,
  chhah: 6,
  che: 6,
  six: 6,
  छह: 6,
  छे: 6,
  छः: 6,
  saat: 7,
  sat: 7,
  seven: 7,
  सात: 7,
  aath: 8,
  ath: 8,
  eight: 8,
  आठ: 8,
  nau: 9,
  nine: 9,
  नौ: 9,
  das: 10,
  dus: 10,
  ten: 10,
  दस: 10,
  gyarah: 11,
  eleven: 11,
  ग्यारह: 11,
  barah: 12,
  twelve: 12,
  बारह: 12,
  terah: 13,
  thirteen: 13,
  तेरह: 13,
  chaudah: 14,
  fourteen: 14,
  चौदह: 14,
  pandrah: 15,
  fifteen: 15,
  पंद्रह: 15,
  पन्द्रह: 15,
  solah: 16,
  sixteen: 16,
  सोलह: 16,
  satrah: 17,
  seventeen: 17,
  सत्रह: 17,
  atharah: 18,
  eighteen: 18,
  अठारह: 18,
  unnees: 19,
  nineteen: 19,
  उन्नीस: 19,
  bees: 20,
  twenty: 20,
  बीस: 20,
  pachees: 25,
  पच्चीस: 25,
  tees: 30,
  thirty: 30,
  तीस: 30,
  chalis: 40,
  forty: 40,
  चालीस: 40,
  pachas: 50,
  fifty: 50,
  पचास: 50,
  bawan: 52,
  बावन: 52,
  बावंद: 52,
  saath: 60,
  sixty: 60,
  साठ: 60,
  sattar: 70,
  seventy: 70,
  सत्तर: 70,
  assi: 80,
  eighty: 80,
  अस्सी: 80,
  nabbe: 90,
  ninety: 90,
  नब्बे: 90,
  sau: 100,
  hundred: 100,
  सौ: 100,
};

const FRACTION_MODIFIERS = new Set([
  'derh',
  'dedh',
  'डेढ़',
  'dhai',
  'ढाई',
  'aadha',
  'aadhi',
  'half',
  'आधा',
  'आधी',
  'sawa',
  'सवा',
  'sadhe',
  'saadhe',
  'साढ़े',
  'साढे',
  'pauna',
  'paune',
  'पौना',
  'पौने',
  'paav',
  'पाव',
]);

export function normalizeDigits(input: string): string {
  return input.replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch);
}

function tokenizeWords(input: string): string[] {
  return normalizeDigits(input)
    .toLowerCase()
    .replace(/[।,;:!?()[\]"'']/g, ' ')
    .replace(/(?<!\d)\.(?!\d)/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function parseHindiNumber(phrase: string): number | null {
  const tokens = tokenizeWords(phrase);
  if (tokens.length === 0) return null;

  let total = 0;
  let current = 0;
  let found = false;

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (!token) continue;

    if (/^\d+(?:\.\d+)?$/.test(token)) {
      current += Number(token);
      found = true;
      continue;
    }

    if (token === 'derh' || token === 'dedh' || token === 'डेढ़') {
      current += 1.5;
      found = true;
      continue;
    }
    if (token === 'dhai' || token === 'ढाई') {
      current += 2.5;
      found = true;
      continue;
    }
    if (
      token === 'aadha' ||
      token === 'aadhi' ||
      token === 'half' ||
      token === 'आधा' ||
      token === 'आधी'
    ) {
      current += 0.5;
      found = true;
      continue;
    }
    if (token === 'paav' || token === 'पाव') {
      current += 0.25;
      found = true;
      continue;
    }
    if (token === 'sawa' || token === 'सवा') {
      const next = tokens[i + 1];
      const nextVal = next ? parseSingleNumericToken(next) : null;
      if (nextVal !== null) {
        current += nextVal + 0.25;
        i += 1;
      } else {
        current += 1.25;
      }
      found = true;
      continue;
    }
    if (token === 'sadhe' || token === 'saadhe' || token === 'साढ़े' || token === 'साढे') {
      const next = tokens[i + 1];
      const nextVal = next ? parseSingleNumericToken(next) : null;
      if (nextVal !== null) {
        current += nextVal + 0.5;
        i += 1;
        found = true;
      }
      continue;
    }
    if (token === 'pauna' || token === 'paune' || token === 'पौना' || token === 'पौने') {
      const next = tokens[i + 1];
      const nextVal = next ? parseSingleNumericToken(next) : null;
      if (nextVal !== null) {
        current += Math.max(0, nextVal - 0.25);
        i += 1;
      } else {
        current += 0.75;
      }
      found = true;
      continue;
    }

    if (token === 'sau' || token === 'hundred' || token === 'सौ') {
      current = (current > 0 ? current : 1) * 100;
      total += current;
      current = 0;
      found = true;
      continue;
    }

    const mapped = NUMBER_WORDS[token];
    if (mapped !== undefined) {
      current += mapped;
      found = true;
    }
  }

  return found ? Math.round((total + current) * 1000) / 1000 : null;
}

function parseSingleNumericToken(token: string): number | null {
  if (/^\d+(?:\.\d+)?$/.test(token)) return Number(token);
  return NUMBER_WORDS[token] ?? null;
}

function isNumberToken(token: string): boolean {
  return /^\d+(?:\.\d+)?$/.test(token) || token in NUMBER_WORDS || FRACTION_MODIFIERS.has(token);
}

function extractNumberBeforeUnit(tokens: string[], unitIndex: number): number | null {
  const numTokens: string[] = [];
  for (let i = unitIndex - 1; i >= 0 && numTokens.length < 4; i -= 1) {
    const tok = tokens[i];
    if (!tok) break;
    if (isNumberToken(tok)) {
      numTokens.unshift(tok);
    } else if (tok === 'and' || tok === 'aur' || tok === 'और') {
      continue;
    } else {
      break;
    }
  }
  return numTokens.length > 0 ? parseHindiNumber(numTokens.join(' ')) : null;
}

export function extractVisitDate(text: string, todayIso: string): string | null {
  const norm = normalizeDigits(text).toLowerCase();
  const isoMatch = /\b(\d{4}-\d{2}-\d{2})\b/.exec(norm);
  if (isoMatch?.[1]) return isoMatch[1];

  const tokens = tokenizeWords(norm);
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (
      (tok === 'pehle' || tok === 'pahle' || tok === 'ago' || tok === 'पहले') &&
      i > 0 &&
      (tokens[i - 1] === 'din' ||
        tokens[i - 1] === 'दिन' ||
        tokens[i - 1] === 'day' ||
        tokens[i - 1] === 'days')
    ) {
      const daysAgo = extractNumberBeforeUnit(tokens, i - 1);
      if (daysAgo !== null) {
        return offsetIsoDays(todayIso, -Math.round(daysAgo));
      }
    }
  }

  if (/\b(parson|parso)\b|परसों/.test(norm)) return offsetIsoDays(todayIso, -2);
  if (/\b(kal|yesterday)\b|कल/.test(norm)) return offsetIsoDays(todayIso, -1);
  if (/\b(aaj|today)\b|आज/.test(norm)) return todayIso;

  return null;
}

export function extractWeightKg(text: string): number | null {
  const tokens = tokenizeWords(text);
  const kiloUnits = new Set(['kilo', 'kg', 'kgs', 'kilogram', 'kilograms', 'किलो', 'किग्रा']);
  const gramUnits = new Set(['gram', 'grams', 'gm', 'gms', 'g', 'ग्राम']);

  let kg = 0;
  let grams = 0;
  let hasKilo = false;
  let hasGram = false;

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (!tok) continue;
    if (kiloUnits.has(tok)) {
      const val = extractNumberBeforeUnit(tokens, i);
      if (val !== null) {
        kg = val;
        hasKilo = true;
      }
    } else if (gramUnits.has(tok)) {
      const val = extractNumberBeforeUnit(tokens, i);
      if (val !== null) {
        grams = val;
        hasGram = true;
      }
    }
  }

  if (hasKilo || hasGram) {
    const total = kg + grams / 1000;
    return Math.round(total * 1000) / 1000;
  }

  const weightKeywordIdx = tokens.findIndex(
    (t) => t === 'wajan' || t === 'vajan' || t === 'weight' || t === 'वज़न' || t === 'वजन',
  );
  if (weightKeywordIdx >= 0) {
    const slice = tokens.slice(weightKeywordIdx + 1, weightKeywordIdx + 5).join(' ');
    const fallbackNum = parseHindiNumber(slice);
    if (fallbackNum !== null) return fallbackNum;
  }

  return null;
}

export function extractAge(text: string): { ageDays: number | null; ageMonths: number | null } {
  const tokens = tokenizeWords(text);
  const dayUnits = new Set(['din', 'day', 'days', 'दिन']);
  const weekUnits = new Set(['hafte', 'hafta', 'week', 'weeks', 'हफ़्ते', 'हफ्ते', 'हफ़्ता', 'हफ्ता']);
  const monthUnits = new Set([
    'mahine',
    'mahina',
    'maah',
    'month',
    'months',
    'महीने',
    'महीना',
    'माह',
  ]);
  const yearUnits = new Set(['saal', 'sal', 'varsh', 'year', 'years', 'साल', 'वर्ष']);

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (!tok) continue;
    const next = tokens[i + 1];
    if (next === 'pehle' || next === 'pahle' || next === 'ago' || next === 'पहले') continue;

    if (dayUnits.has(tok)) {
      const val = extractNumberBeforeUnit(tokens, i);
      if (val !== null) return { ageDays: Math.round(val), ageMonths: null };
    }
    if (weekUnits.has(tok)) {
      const val = extractNumberBeforeUnit(tokens, i);
      if (val !== null) return { ageDays: Math.round(val * DAYS_PER_WEEK), ageMonths: null };
    }
    if (monthUnits.has(tok)) {
      const val = extractNumberBeforeUnit(tokens, i);
      if (val !== null) return { ageDays: null, ageMonths: Math.round(val) };
    }
    if (yearUnits.has(tok)) {
      const val = extractNumberBeforeUnit(tokens, i);
      if (val !== null) return { ageDays: null, ageMonths: Math.round(val * 12) };
    }
  }

  return { ageDays: null, ageMonths: null };
}

function cleanHouseholdCandidate(raw: string): string | null {
  const cleaned = raw
    .replace(/^(?:aaj|kal|parson|parso|today|yesterday|आज|कल|परसों|मैं|हम|main|hum)\s+/gi, '')
    .replace(/^[,.\s।]+|[,.\s।]+$/g, '')
    .trim();
  if (!cleaned) return null;
  const words = cleaned.split(/\s+/).slice(-3);
  return words.join(' ');
}

export function extractHouseholdName(text: string): string | null {
  const patterns = [
    /([^\n।,.?!]+?)\s+(?:के\s+घर|के\s+यहाँ|के\s+यहां)/i,
    /([^\n।,.?!]+?)\s+(?:ke\s+ghar|ke\s+yahan|ke\s+yahaa|ki\s+ghar)/i,
    /\b(?:at|visited)\s+([A-Za-z][A-Za-z\s]{1,30}?)(?:'s\s+(?:house|home)|[,.]|$)/i,
  ];

  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match?.[1]) {
      const candidate = cleanHouseholdCandidate(match[1]);
      if (candidate) return candidate;
    }
  }
  return null;
}

export function inferPersonType(
  text: string,
  ageDays: number | null,
  ageMonths: number | null,
): ExtractedRecord['person_type'] {
  const lower = text.toLowerCase();
  if (/गर्भवती|garbhvati|pregnant|\banc\b/i.test(lower)) {
    return 'pregnant_woman';
  }
  if (/नवजात|navjat|newborn/i.test(lower)) {
    return 'newborn';
  }
  if (/बच्चा|बच्ची|बचा|बची|बेटी|बेटा|bachcha|bacha|bachchi|beti|beta|baby|child|infant/i.test(lower)) {
    if (ageDays !== null && ageDays <= NEWBORN_MAX_DAYS && ageMonths === null) {
      return 'newborn';
    }
    return 'child';
  }
  if (ageDays !== null) {
    return ageDays <= NEWBORN_MAX_DAYS ? 'newborn' : 'child';
  }
  if (ageMonths !== null) {
    return 'child';
  }
  return null;
}

function extractNotes(text: string): string | null {
  const clauses = text
    .split(/[।.\n]+/)
    .flatMap((part) => part.split(/[,;]+/))
    .map((c) => c.trim())
    .filter(Boolean);

  const structuralPattern =
    /(?:के\s+घर|के\s+यहाँ|के\s+यहां|ke\s+ghar|ke\s+yahan|gayi\s+thi|गई\s+थी|दिन\s+का|दिन\s+की|हफ़्ते\s+का|हफ्ते\s+का|महीने\s+का|महीने\s+की|din\s+ka|din\s+ki|hafte\s+ka|mahine\s+ka|mahine\s+ki|वज़न|वजन|wajan|vajan|weight)/i;

  const extra = clauses.filter((clause) => !structuralPattern.test(clause));
  return extra.length > 0 ? extra.join(', ') : null;
}

export function parseHindi(transcript: string, todayIso: string): ExtractedRecord {
  const trimmed = transcript.trim();
  const visit_date = extractVisitDate(trimmed, todayIso);
  const household_name = extractHouseholdName(trimmed);
  const { ageDays, ageMonths } = extractAge(trimmed);
  const weight_kg = extractWeightKg(trimmed);
  const person_type = inferPersonType(trimmed, ageDays, ageMonths);

  const delivery_type: ExtractedRecord['delivery_type'] = /घर\s+पर|home\s+delivery/i.test(trimmed)
    ? 'home'
    : /अस्पताल|hospital|institutional/i.test(trimmed)
      ? 'institutional'
      : null;

  const visit_type: ExtractedRecord['visit_type'] = /टीका|vaccine|immunis/i.test(trimmed)
    ? 'immunisation'
    : person_type === 'newborn'
      ? 'HBNC'
      : person_type === 'child'
        ? 'HBYC'
        : person_type === 'pregnant_woman'
          ? 'ANC'
          : null;

  const missing_fields: string[] = [];
  if (!visit_date) missing_fields.push('visit_date');
  if (!household_name) missing_fields.push('household_name');
  if (!person_type) missing_fields.push('person_type');
  if (ageDays === null && ageMonths === null && person_type !== 'pregnant_woman') {
    missing_fields.push('age');
  }
  if ((person_type === 'newborn' || person_type === 'child') && weight_kg === null) {
    missing_fields.push('weight');
  }

  return {
    visit_date,
    household_name,
    person_type,
    person_name: null,
    dob_or_delivery_date: null,
    age_days: ageDays,
    age_months: ageMonths,
    weight_kg,
    delivery_type,
    visit_type,
    notes: extractNotes(trimmed),
    missing_fields,
  };
}

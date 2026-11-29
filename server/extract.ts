import type { Request, Response } from 'express';
import {
  buildExtractUserPrompt,
  EXTRACTION_SYSTEM_PROMPT,
  GEMINI_RESPONSE_SCHEMA,
  GROQ_EXTRACTION_SYSTEM_PROMPT,
} from '../src/features/extract/prompt.js';
import { ExtractedRecordSchema, ExtractRequestSchema } from '../src/features/extract/schema.js';
import {
  EXTRACT_TIMEOUT_MS,
  LLM_TEMPERATURE,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS,
  UPSTREAM_USER_AGENT,
} from '../src/lib/constants.js';
import type { ServerEnv } from '../src/lib/env.js';

const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = ipBuckets.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function isLoopbackHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}

function isOriginAllowed(req: Request, allowedOrigin: string): boolean {
  const origin = req.get('origin');
  if (!origin) return true;
  if (allowedOrigin) {
    return origin === allowedOrigin;
  }
  const host = req.get('host');
  if (!host) return false;
  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.host === host) return true;
    const reqHostname = host.split(':')[0] ?? '';
    return isLoopbackHost(parsedOrigin.hostname) && isLoopbackHost(reqHostname);
  } catch {
    return false;
  }
}

function cleanNonEmptyString(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizePersonType(raw: unknown, ageDays: number | null): string | null {
  const s = cleanNonEmptyString(raw)?.toLowerCase();
  if (!s) return null;
  if (['newborn', 'child', 'pregnant_woman', 'other'].includes(s)) return s;
  if (/नवजात|navjat|newborn/.test(s)) return 'newborn';
  if (/गर्भवती|garbhvati|pregnant|anc/.test(s)) return 'pregnant_woman';
  if (/बच्चा|बच्ची|बचा|child|baby|infant/.test(s)) {
    return ageDays !== null && ageDays <= 42 ? 'newborn' : 'child';
  }
  return 'other';
}

function normalizeVisitType(raw: unknown, personType: string | null): string | null {
  const s = cleanNonEmptyString(raw)?.toLowerCase();
  if (!s) return null;
  if (['hbnc', 'hbyc', 'anc', 'immunisation', 'other'].includes(s)) {
    return s === 'hbnc'
      ? 'HBNC'
      : s === 'hbyc'
        ? 'HBYC'
        : s === 'anc'
          ? 'ANC'
          : s === 'immunisation'
            ? 'immunisation'
            : 'other';
  }
  if (/antenatal|anc|गर्भवती/.test(s)) return 'ANC';
  if (/नवजात|newborn|hbnc/.test(s)) return 'HBNC';
  if (/hbyc|child/.test(s)) return 'HBYC';
  if (/immunis|vaccin|टीका/.test(s)) return 'immunisation';
  if (personType === 'newborn') return 'HBNC';
  if (personType === 'child') return 'HBYC';
  if (personType === 'pregnant_woman') return 'ANC';
  return 'other';
}

function normalizeRawExtraction(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null) return raw;
  const obj = { ...(raw as Record<string, unknown>) };

  const ageDays = typeof obj.age_days === 'number' && obj.age_days >= 0 ? obj.age_days : null;
  const rawMonths =
    typeof obj.age_months === 'number' && obj.age_months >= 0 ? obj.age_months : null;
  const ageMonths = ageDays !== null && rawMonths === 0 ? null : rawMonths;

  const personType = normalizePersonType(obj.person_type, ageDays);
  const visitType = normalizeVisitType(obj.visit_type, personType);

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  const rawVisitDate = cleanNonEmptyString(obj.visit_date);
  const rawDob = cleanNonEmptyString(obj.dob_or_delivery_date);

  return {
    visit_date: rawVisitDate && dateRegex.test(rawVisitDate) ? rawVisitDate : null,
    household_name: cleanNonEmptyString(obj.household_name),
    person_type: personType,
    person_name: cleanNonEmptyString(obj.person_name),
    dob_or_delivery_date: rawDob && dateRegex.test(rawDob) ? rawDob : null,
    age_days: ageDays,
    age_months: ageMonths,
    weight_kg: typeof obj.weight_kg === 'number' && obj.weight_kg >= 0 ? obj.weight_kg : null,
    delivery_type:
      obj.delivery_type === 'institutional' || obj.delivery_type === 'home'
        ? obj.delivery_type
        : null,
    visit_type: visitType,
    notes: cleanNonEmptyString(obj.notes),
    missing_fields: Array.isArray(obj.missing_fields)
      ? obj.missing_fields.filter((x): x is string => typeof x === 'string')
      : [],
  };
}

async function extractWithGroq(
  transcript: string,
  today: string,
  lang: 'hi' | 'en',
  targetField: string | undefined,
  env: ServerEnv,
): Promise<unknown> {
  const baseUrl = env.GROQ_API_BASE_URL.replace(/\/+$/, '');
  const endpoint = `${baseUrl}/chat/completions`;
  const systemPrompt = env.GROQ_EXTRACT_SYSTEM_PROMPT || GROQ_EXTRACTION_SYSTEM_PROMPT;
  const userContent = buildExtractUserPrompt(transcript, today, lang, targetField);

  const apiRes = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.GROQ_API_KEY}`,
      'User-Agent': UPSTREAM_USER_AGENT,
    },
    body: JSON.stringify({
      model: env.GROQ_EXTRACT_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
      response_format: { type: 'json_object' },
      temperature: LLM_TEMPERATURE,
    }),
    signal: AbortSignal.timeout(EXTRACT_TIMEOUT_MS),
  });

  if (!apiRes.ok) {
    throw new Error(`groq_upstream_error_${apiRes.status}`);
  }

  const data = (await apiRes.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('empty_groq_output');
  }
  return JSON.parse(content) as unknown;
}

async function extractWithGemini(
  transcript: string,
  today: string,
  lang: 'hi' | 'en',
  targetField: string | undefined,
  env: ServerEnv,
): Promise<unknown> {
  const baseUrl = env.GEMINI_API_BASE_URL.replace(/\/+$/, '');
  const endpoint = `${baseUrl}/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent`;
  const apiRes = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: EXTRACTION_SYSTEM_PROMPT }] },
      contents: [
        {
          role: 'user',
          parts: [{ text: buildExtractUserPrompt(transcript, today, lang, targetField) }],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: GEMINI_RESPONSE_SCHEMA,
        temperature: LLM_TEMPERATURE,
      },
    }),
    signal: AbortSignal.timeout(EXTRACT_TIMEOUT_MS),
  });

  if (!apiRes.ok) {
    throw new Error(`gemini_upstream_error_${apiRes.status}`);
  }

  const body = (await apiRes.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const rawJsonText = body.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawJsonText) {
    throw new Error('empty_llm_output');
  }
  return JSON.parse(rawJsonText) as unknown;
}

export async function handleExtractRequest(
  req: Request,
  res: Response,
  env: ServerEnv,
): Promise<void> {
  if (!isOriginAllowed(req, env.ALLOWED_ORIGIN)) {
    res.status(403).json({ error: 'forbidden_origin' });
    return;
  }

  const clientIp = req.ip ?? 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ error: 'rate_limited' });
    return;
  }

  const hasKey = Boolean(env.GROQ_API_KEY || env.GEMINI_API_KEY);
  if (!hasKey) {
    res.status(501).json({ error: 'key_not_set' });
    return;
  }

  const inputResult = ExtractRequestSchema.safeParse(req.body);
  if (!inputResult.success) {
    res.status(400).json({ error: 'invalid_request' });
    return;
  }

  const { transcript, today, lang, targetField } = inputResult.data;

  try {
    const rawParsed = env.GROQ_API_KEY
      ? await extractWithGroq(transcript, today, lang, targetField, env)
      : await extractWithGemini(transcript, today, lang, targetField, env);

    const normalized = normalizeRawExtraction(rawParsed);
    const validated = ExtractedRecordSchema.safeParse(normalized);
    if (!validated.success) {
      res.status(502).json({ error: 'invalid_llm_schema' });
      return;
    }

    res.json(validated.data);
  } catch {
    res.status(502).json({ error: 'llm_request_failed' });
  }
}

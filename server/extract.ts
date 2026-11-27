import type { Request, Response } from 'express';
import {
  buildExtractUserPrompt,
  EXTRACTION_SYSTEM_PROMPT,
  GEMINI_RESPONSE_SCHEMA,
} from '../src/features/extract/prompt.js';
import { ExtractedRecordSchema, ExtractRequestSchema } from '../src/features/extract/schema.js';
import {
  EXTRACT_TIMEOUT_MS,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS,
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

function isOriginAllowed(req: Request, allowedOrigin: string): boolean {
  const origin = req.get('origin');
  if (!origin) return true;
  if (allowedOrigin) {
    return origin === allowedOrigin;
  }
  const host = req.get('host');
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const GROQ_SYSTEM_PROMPT = `${EXTRACTION_SYSTEM_PROMPT}

You MUST return a JSON object with EXACTLY these keys (use null if unknown):
- visit_date: string (YYYY-MM-DD) or null
- household_name: string or null
- person_type: "newborn" | "child" | "pregnant_woman" | "other" | null
- person_name: string or null
- dob_or_delivery_date: string (YYYY-MM-DD) or null
- age_days: number or null
- age_months: number or null
- weight_kg: number or null
- delivery_type: "institutional" | "home" | null
- visit_type: "HBNC" | "HBYC" | "ANC" | "immunisation" | "other" | null
- notes: string or null
- missing_fields: string[] (names of missing critical fields, e.g. ["person_name", "weight_kg"])
`;

async function extractWithGroq(
  transcript: string,
  today: string,
  lang: 'hi' | 'en',
  env: ServerEnv,
): Promise<unknown> {
  const endpoint = 'https://api.groq.com/openai/v1/chat/completions';
  const apiRes = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.GROQ_API_KEY}`,
      'User-Agent': 'Mozilla/5.0 (compatible; SunoASHA/1.0)',
    },
    body: JSON.stringify({
      model: env.GROQ_EXTRACT_MODEL,
      messages: [
        { role: 'system', content: GROQ_SYSTEM_PROMPT },
        { role: 'user', content: buildExtractUserPrompt(transcript, today, lang) },
      ],
      response_format: { type: 'json_object' },
      temperature: 0,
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
  env: ServerEnv,
): Promise<unknown> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent`;
  const apiRes = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: EXTRACTION_SYSTEM_PROMPT }] },
      contents: [
        { role: 'user', parts: [{ text: buildExtractUserPrompt(transcript, today, lang) }] },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: GEMINI_RESPONSE_SCHEMA,
        temperature: 0,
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

  const { transcript, today, lang } = inputResult.data;

  try {
    const rawParsed = env.GROQ_API_KEY
      ? await extractWithGroq(transcript, today, lang, env)
      : await extractWithGemini(transcript, today, lang, env);

    const validated = ExtractedRecordSchema.safeParse(rawParsed);
    if (!validated.success) {
      res.status(502).json({ error: 'invalid_llm_schema' });
      return;
    }

    res.json(validated.data);
  } catch {
    res.status(502).json({ error: 'llm_request_failed' });
  }
}

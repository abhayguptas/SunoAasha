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

  if (!env.GEMINI_API_KEY) {
    res.status(501).json({ error: 'key_not_set' });
    return;
  }

  const inputResult = ExtractRequestSchema.safeParse(req.body);
  if (!inputResult.success) {
    res.status(400).json({ error: 'invalid_request' });
    return;
  }

  const { transcript, today, lang } = inputResult.data;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent`;

  try {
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
      res.status(502).json({ error: 'llm_upstream_error' });
      return;
    }

    const body = (await apiRes.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawJsonText = body.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJsonText) {
      res.status(502).json({ error: 'empty_llm_output' });
      return;
    }

    const parsedJson = JSON.parse(rawJsonText) as unknown;
    const validated = ExtractedRecordSchema.safeParse(parsedJson);
    if (!validated.success) {
      res.status(502).json({ error: 'invalid_llm_schema' });
      return;
    }

    res.json(validated.data);
  } catch {
    res.status(502).json({ error: 'llm_request_failed' });
  }
}

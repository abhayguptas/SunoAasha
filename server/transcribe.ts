import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  WHISPER_DOMAIN_PROMPTS,
  WHISPER_SILENCE_HALLUCINATIONS,
} from '../src/features/extract/prompt.js';
import { TRANSCRIBE_TIMEOUT_MS, UPSTREAM_USER_AGENT } from '../src/lib/constants.js';
import type { ServerEnv } from '../src/lib/env.js';

const TranscribeRequestSchema = z.object({
  audioBase64: z.string().min(1),
  mimeType: z.string().optional().default('audio/webm'),
  lang: z.string().optional().default('hi'),
});

function isSilenceHallucination(text: string): boolean {
  const normalized = text.trim().toLowerCase();
  if (!normalized) return true;
  if (WHISPER_SILENCE_HALLUCINATIONS.has(normalized)) return true;
  // Filter repeated punctuation or single punctuation
  return /^[.\s,।!?-]+$/.test(normalized);
}

export async function handleTranscribeRequest(
  req: Request,
  res: Response,
  env: ServerEnv,
): Promise<void> {
  if (!env.GROQ_API_KEY) {
    res.status(501).json({ error: 'groq_not_configured' });
    return;
  }

  const parsed = TranscribeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'invalid_audio_payload' });
    return;
  }

  const { audioBase64, mimeType, lang } = parsed.data;
  const isHindi = lang.startsWith('hi');
  const langCode = isHindi ? 'hi' : 'en';
  const domainPrompt = isHindi
    ? env.WHISPER_PROMPT_HI || WHISPER_DOMAIN_PROMPTS.hi
    : env.WHISPER_PROMPT_EN || WHISPER_DOMAIN_PROMPTS.en;

  try {
    const audioBuffer = Buffer.from(audioBase64, 'base64');
    const ext = mimeType.includes('wav') ? 'wav' : mimeType.includes('mp4') ? 'm4a' : 'webm';
    const filename = `recording.${ext}`;

    const formData = new FormData();
    formData.append('model', env.GROQ_WHISPER_MODEL);
    formData.append('language', langCode);
    formData.append('prompt', domainPrompt);
    formData.append('temperature', '0');
    formData.append(
      'file',
      new Blob([audioBuffer], { type: mimeType.split(';')[0] || 'audio/webm' }),
      filename,
    );

    const baseUrl = env.GROQ_API_BASE_URL.replace(/\/+$/, '');
    const apiRes = await fetch(`${baseUrl}/audio/transcriptions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GROQ_API_KEY}`,
        'User-Agent': UPSTREAM_USER_AGENT,
      },
      body: formData,
      signal: AbortSignal.timeout(TRANSCRIBE_TIMEOUT_MS),
    });

    if (!apiRes.ok) {
      const errText = await apiRes.text().catch(() => '');
      res.status(502).json({ error: 'stt_upstream_error', details: errText });
      return;
    }

    const json = (await apiRes.json()) as { text?: string };
    const rawTranscript = (json.text ?? '').trim();
    const transcript = isSilenceHallucination(rawTranscript) ? '' : rawTranscript;
    res.json({ ok: true, transcript });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown transcription error';
    res.status(500).json({ error: 'transcribe_failed', message });
  }
}

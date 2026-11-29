import type { Request, Response } from 'express';
import { z } from 'zod';
import type { ServerEnv } from '../src/lib/env.js';

const TranscribeRequestSchema = z.object({
  audioBase64: z.string().min(1),
  mimeType: z.string().optional().default('audio/webm'),
  lang: z.string().optional().default('hi'),
});

const WHISPER_PROMPTS = {
  hi: 'आशा कार्यकर्ता विज़िट रिकॉर्ड: परिवार का नाम, गुप्ता फैमिली, शर्मा परिवार, सुनीता देवी, मीरा यादव, राजू, नवजात, बच्चा, बच्ची, गर्भवती महिला, उम्र दिन महीने साल, बावन साल, वज़न किलो ग्राम, आज, कल, परसों, दूध पी रहा है, खांसी बुखार नहीं है, अस्पताल में जन्म, सब ठीक है, टीकाकरण।',
  en: 'ASHA worker home visit update: family name Gupta family, Sunita Devi, Anita Sharma, newborn, baby, child, pregnant woman, age days weeks months years, weight kg grams, today, yesterday, hospital delivery, breastfeeding well, immunization.',
} as const;

const SILENCE_HALLUCINATIONS = new Set([
  '.',
  '..',
  '...',
  'you',
  'thank you',
  'thank you.',
  'thanks for watching',
  'thanks for watching.',
  'सब्सक्राइब',
]);

function isSilenceHallucination(text: string): boolean {
  const normalized = text.trim().toLowerCase();
  if (!normalized) return true;
  if (SILENCE_HALLUCINATIONS.has(normalized)) return true;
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
  const domainPrompt = isHindi ? WHISPER_PROMPTS.hi : WHISPER_PROMPTS.en;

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

    const apiRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GROQ_API_KEY}`,
        'User-Agent': 'Mozilla/5.0 (compatible; SunoASHA/1.0)',
      },
      body: formData,
      signal: AbortSignal.timeout(20000),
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

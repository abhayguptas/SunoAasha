import type { Request, Response } from 'express';
import { z } from 'zod';
import type { ServerEnv } from '../src/lib/env.js';

const TranscribeRequestSchema = z.object({
  audioBase64: z.string().min(1),
  mimeType: z.string().optional().default('audio/webm'),
  lang: z.string().optional().default('hi'),
});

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

  try {
    const audioBuffer = Buffer.from(audioBase64, 'base64');
    const ext = mimeType.includes('wav') ? 'wav' : mimeType.includes('mp4') ? 'm4a' : 'webm';
    const filename = `recording.${ext}`;

    const boundary = `----WebKitFormBoundary${Date.now().toString(16)}`;
    const headerPart = Buffer.from(
      `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="model"\r\n\r\n` +
        `${env.GROQ_WHISPER_MODEL}\r\n` +
        `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="language"\r\n\r\n` +
        `${lang.startsWith('hi') ? 'hi' : 'en'}\r\n` +
        `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="file"; filename="${filename}"\r\n` +
        `Content-Type: ${mimeType}\r\n\r\n`,
      'utf-8',
    );
    const footerPart = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf-8');
    const multipartBody = Buffer.concat([headerPart, audioBuffer, footerPart]);

    const apiRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GROQ_API_KEY}`,
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'User-Agent': 'Mozilla/5.0 (compatible; SunoASHA/1.0)',
      },
      body: multipartBody,
      signal: AbortSignal.timeout(20000),
    });

    if (!apiRes.ok) {
      const errText = await apiRes.text().catch(() => '');
      res.status(502).json({ error: 'stt_upstream_error', details: errText });
      return;
    }

    const json = (await apiRes.json()) as { text?: string };
    const transcript = (json.text ?? '').trim();
    res.json({ ok: true, transcript });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown transcription error';
    res.status(500).json({ error: 'transcribe_failed', message });
  }
}

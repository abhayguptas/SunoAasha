import path from 'node:path';
import express from 'express';
import { parseServerEnv } from '../src/lib/env.js';
import { handleExtractRequest } from './extract.js';
import { createStaticGzipMiddleware } from './staticGzip.js';
import { handleTranscribeRequest } from './transcribe.js';

try {
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile();
  }
} catch {
  // Ignore if .env is missing
}

const env = parseServerEnv(process.env);
const app = express();

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'microphone=(self)');
  next();
});

app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  const aiAvailable = Boolean(env.GROQ_API_KEY || env.GEMINI_API_KEY);
  const modelName = env.GROQ_API_KEY
    ? `Groq (${env.GROQ_EXTRACT_MODEL})`
    : env.GEMINI_API_KEY
      ? env.GEMINI_MODEL
      : 'Sakhi Rules Engine';

  res.json({
    ok: true,
    aiAvailable,
    modelName,
    sttAvailable: Boolean(env.GROQ_API_KEY),
  });
});

app.post('/api/extract', (req, res) => {
  void handleExtractRequest(req, res, env);
});

app.post('/api/transcribe', (req, res) => {
  void handleTranscribeRequest(req, res, env);
});

const distDir = path.resolve(process.cwd(), 'dist');
app.use(createStaticGzipMiddleware(distDir));
app.use(
  express.static(distDir, {
    setHeaders: (res, filePath) => {
      if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  }),
);
app.get('/{*path}', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(env.PORT, () => {
  console.log(`SunoASHA server listening on http://localhost:${env.PORT}`);
});

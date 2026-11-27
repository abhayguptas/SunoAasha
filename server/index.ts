import path from 'node:path';
import express from 'express';
import { parseServerEnv } from '../src/lib/env.js';

const env = parseServerEnv(process.env);
const app = express();

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'microphone=(self)');
  next();
});

app.use(express.json({ limit: '16kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiAvailable: Boolean(env.GEMINI_API_KEY),
  });
});

app.post('/api/extract', (_req, res) => {
  if (!env.GEMINI_API_KEY) {
    res.status(501).json({ error: 'key_not_set' });
    return;
  }
  res.status(501).json({ error: 'not_implemented' });
});

const distDir = path.resolve(process.cwd(), 'dist');
app.use(express.static(distDir));
app.get('/{*path}', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(env.PORT, () => {
  console.log(`SunoASHA server listening on http://localhost:${env.PORT}`);
});

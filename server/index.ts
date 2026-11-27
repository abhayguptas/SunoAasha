import path from 'node:path';
import express from 'express';
import { parseServerEnv } from '../src/lib/env.js';
import { handleExtractRequest } from './extract.js';
import { createStaticGzipMiddleware } from './staticGzip.js';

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
    modelName: env.GEMINI_API_KEY ? env.GEMINI_MODEL : 'Sakhi Rules Engine',
  });
});

app.post('/api/extract', (req, res) => {
  void handleExtractRequest(req, res, env);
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

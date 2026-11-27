import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import type { NextFunction, Request, Response } from 'express';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

interface CachedAsset {
  raw: Buffer;
  gz: Buffer;
  contentType: string;
  immutable: boolean;
}

function collectAssets(baseDir: string, currentDir: string, map: Map<string, CachedAsset>): void {
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      collectAssets(baseDir, fullPath, map);
      continue;
    }
    const ext = path.extname(entry.name);
    const contentType = MIME_TYPES[ext];
    if (!contentType) continue;

    const rel = `/${path.relative(baseDir, fullPath).split(path.sep).join('/')}`;
    const raw = fs.readFileSync(fullPath);
    const gz = gzipSync(raw, { level: 9 });
    const immutable = rel.startsWith('/assets/');
    map.set(rel, { raw, gz, contentType, immutable });
  }
}

export function createStaticGzipMiddleware(distDir: string) {
  const assets = new Map<string, CachedAsset>();
  if (fs.existsSync(distDir)) {
    collectAssets(distDir, distDir, assets);
  }

  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }

    const reqPath = req.path === '/' ? '/index.html' : req.path;
    const asset =
      assets.get(reqPath) ??
      (!reqPath.startsWith('/api/') && !path.extname(reqPath)
        ? assets.get('/index.html')
        : undefined);
    if (!asset) {
      next();
      return;
    }

    res.setHeader('Content-Type', asset.contentType);
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader(
      'Cache-Control',
      asset.immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
    );

    const acceptsGzip = (req.get('accept-encoding') ?? '').includes('gzip');
    if (acceptsGzip) {
      res.setHeader('Content-Encoding', 'gzip');
      res.send(req.method === 'HEAD' ? undefined : asset.gz);
      return;
    }
    res.send(req.method === 'HEAD' ? undefined : asset.raw);
  };
}

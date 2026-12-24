import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  LIVE_CACHE_TTL_MS,
  fetchRealSportsPayload,
  generateTogelForWib,
  getWibParts,
} from './shared/apiCore.ts';
import type { SportsDailyPayload } from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const CACHE_DIR = path.resolve('/tmp', 'molektoto-cache');

if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

interface CachedSports {
  dateKey: string;
  fetchedAtMs: number;
  payload: SportsDailyPayload;
}

let cachedSports: CachedSports | null = null;

function writeDiskCache(dateKey: string, data: SportsDailyPayload) {
  try {
    const file = path.join(CACHE_DIR, `sports-${dateKey}.json`);
    fs.writeFileSync(file, JSON.stringify(data), 'utf-8');
  } catch {
    // non-fatal
  }
}

function readDiskCache(dateKey: string): SportsDailyPayload | null {
  try {
    const file = path.join(CACHE_DIR, `sports-${dateKey}.json`);
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf-8')) as SportsDailyPayload;
    }
  } catch {
    return null;
  }
  return null;
}

const app = express();
app.use(express.json());

app.get('/api/togel/daily', (req: Request, res: Response) => {
  const dateParam = typeof req.query.date === 'string' ? req.query.date : undefined;
  res.json(generateTogelForWib(dateParam));
});

app.get('/api/sports/daily', async (req: Request, res: Response) => {
  const wib = getWibParts();
  const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';

  if (
    !forceRefresh &&
    cachedSports &&
    cachedSports.dateKey === wib.dateKey &&
    Date.now() - cachedSports.fetchedAtMs < LIVE_CACHE_TTL_MS
  ) {
    return res.json(cachedSports.payload);
  }

  try {
    const fresh = await fetchRealSportsPayload(wib.dateKey, wib.dateLabel, {
      maxExtraSubrequests: 40,
    });
    cachedSports = {
      dateKey: wib.dateKey,
      fetchedAtMs: Date.now(),
      payload: fresh,
    };
    writeDiskCache(wib.dateKey, fresh);
    return res.json(fresh);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal memuat data sepak bola.';
    console.error('[api/sports/daily]', message);
    const fallback = readDiskCache(wib.dateKey);
    if (fallback) {
      return res.json(fallback);
    }
    return res.status(502).json({
      error: `Gagal mengambil data pertandingan terkini: ${message}`,
      wibDate: wib.dateKey,
    });
  }
});

app.post('/api/sports/refresh', async (_req: Request, res: Response) => {
  const wib = getWibParts();
  try {
    const fresh = await fetchRealSportsPayload(wib.dateKey, wib.dateLabel, {
      maxExtraSubrequests: 40,
    });
    cachedSports = {
      dateKey: wib.dateKey,
      fetchedAtMs: Date.now(),
      payload: fresh,
    };
    writeDiskCache(wib.dateKey, fresh);
    return res.json(fresh);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal memperbarui data sepak bola.';
    console.error('[api/sports/refresh]', message);
    return res.status(502).json({
      error: `Gagal memperbarui data pertandingan: ${message}`,
      wibDate: wib.dateKey,
    });
  }
});

app.get('/api/wib', (_req: Request, res: Response) => {
  res.json(getWibParts());
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MOLEKTOTO server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

import {
  LIVE_CACHE_TTL_MS,
  fetchRealSportsPayload,
  generateTogelForWib,
  getWibParts,
} from '../shared/apiCore.ts';
import type { SportsDailyPayload } from '../src/types.ts';

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnv {
  ASSETS: AssetsFetcher;
}

interface CachedSports {
  dateKey: string;
  fetchedAtMs: number;
  payload: SportsDailyPayload;
}

let cachedSports: CachedSports | null = null;

function jsonResponse(data: unknown, status = 200, cacheSeconds = 0): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': cacheSeconds > 0 ? `public, max-age=${cacheSeconds}` : 'no-store',
  };
  return new Response(JSON.stringify(data), { status, headers });
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/wib') {
      return jsonResponse(getWibParts(), 200, 0);
    }

    if (pathname === '/api/togel/daily') {
      const dateParam = url.searchParams.get('date') || undefined;
      return jsonResponse(generateTogelForWib(dateParam), 200, 30);
    }

    if (pathname === '/api/sports/daily' || pathname === '/api/sports/refresh') {
      const wib = getWibParts();
      const isPostRefresh = pathname === '/api/sports/refresh' && request.method === 'POST';
      const forceRefresh =
        isPostRefresh ||
        url.searchParams.get('refresh') === '1' ||
        url.searchParams.get('refresh') === 'true';

      if (
        !forceRefresh &&
        cachedSports &&
        cachedSports.dateKey === wib.dateKey &&
        Date.now() - cachedSports.fetchedAtMs < LIVE_CACHE_TTL_MS
      ) {
        return jsonResponse(cachedSports.payload, 200, 60);
      }

      try {
        const fresh = await fetchRealSportsPayload(wib.dateKey, wib.dateLabel, {
          maxExtraSubrequests: 22,
        });
        cachedSports = {
          dateKey: wib.dateKey,
          fetchedAtMs: Date.now(),
          payload: fresh,
        };
        return jsonResponse(fresh, 200, 60);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Gagal memuat data sepak bola.';
        if (cachedSports && cachedSports.dateKey === wib.dateKey) {
          return jsonResponse(cachedSports.payload, 200, 30);
        }
        return jsonResponse(
          {
            error: `Gagal mengambil data pertandingan terkini: ${message}`,
            wibDate: wib.dateKey,
          },
          502,
          0,
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};

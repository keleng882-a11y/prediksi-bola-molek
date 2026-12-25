import { useCallback, useEffect, useRef, useState } from 'react';
import TopNav from './components/TopNav';
import BerandaView from './components/BerandaView';
import PrediksiView from './components/PrediksiView';
import LiveSkorView from './components/LiveSkorView';
import KlasemenView from './components/KlasemenView';
import TogelView from './components/TogelView';
import type { NavView, SportsDailyPayload, TogelDailyPayload } from './types';
import { getWibClock, type WibClockInfo } from './utils/wib';
import BG_FOOTBALL_URL from './assets/images/bg_football_arena_1798214668143.jpg';
import BG_TOGEL_URL from './assets/images/bg_togel_balls_1798214669004.jpg';

const SPORTS_CACHE_PREFIX = 'molektoto_sports_v2_';

function readSportsLocalCache(dateKey: string): SportsDailyPayload | null {
  try {
    const raw = localStorage.getItem(`${SPORTS_CACHE_PREFIX}${dateKey}`);
    if (!raw) return null;
    return JSON.parse(raw) as SportsDailyPayload;
  } catch {
    return null;
  }
}

function writeSportsLocalCache(payload: SportsDailyPayload) {
  try {
    localStorage.setItem(`${SPORTS_CACHE_PREFIX}${payload.wibDate}`, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('beranda');
  const [clock, setClock] = useState<WibClockInfo>(() => getWibClock());

  const [sports, setSports] = useState<SportsDailyPayload | null>(() =>
    readSportsLocalCache(getWibClock().dateKey),
  );
  const [sportsLoading, setSportsLoading] = useState<boolean>(!sports);
  const [sportsError, setSportsError] = useState<string | null>(null);

  const [togel, setTogel] = useState<TogelDailyPayload | null>(null);
  const [togelLoading, setTogelLoading] = useState<boolean>(true);
  const [preferredLeague, setPreferredLeague] = useState<string | null>(null);
  const clearPreferredLeague = useCallback(() => setPreferredLeague(null), []);

  const lastDateRef = useRef<string>(clock.dateKey);
  const lastSlotRef = useRef<number>(clock.threeHourSlotIndex);
  const hasSportsRef = useRef<boolean>(Boolean(sports));

  const fetchTogel = useCallback(async (dateKey: string) => {
    try {
      setTogelLoading(true);
      const res = await fetch(`/api/togel/daily?date=${encodeURIComponent(dateKey)}`);
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Gagal memuat pasaran togel');
      }
      const data = (await res.json()) as TogelDailyPayload;
      setTogel(data);
    } catch (err) {
      console.error(err);
    } finally {
      setTogelLoading(false);
    }
  }, []);

  const fetchSports = useCallback(async (force = false) => {
    setSportsError(null);
    if (!force && !hasSportsRef.current) {
      setSportsLoading(true);
    }
    try {
      const url = force ? '/api/sports/daily?refresh=1' : '/api/sports/daily';
      const res = await fetch(url);
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Layanan API pertandingan belum aktif di server ini. Pastikan Worker aktif dan coba muat ulang.');
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Tidak dapat terhubung ke layanan data pertandingan.');
      }
      const payload = data as SportsDailyPayload;
      hasSportsRef.current = true;
      setSports(payload);
      writeSportsLocalCache(payload);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat mengambil jadwal & prediksi terbaru.';
      setSportsError(message);
    } finally {
      setSportsLoading(false);
    }
  }, []);

  // Initial load: always refresh live data (even if local cache exists for instant paint)
  useEffect(() => {
    fetchTogel(lastDateRef.current);
    fetchSports(false);
  }, [fetchSports, fetchTogel]);

  // Automatic background refresh every 3 minutes for live scores, standings & predictions
  useEffect(() => {
    const livePoll = window.setInterval(() => {
      fetchSports(false);
    }, 3 * 60 * 1000);
    return () => window.clearInterval(livePoll);
  }, [fetchSports]);

  // Real-time WIB ticking clock + automatic rollover at 00:00:00 WIB & Toto Wuhan 3-hour slot
  useEffect(() => {
    const timer = window.setInterval(() => {
      const nextClock = getWibClock();
      setClock(nextClock);

      // Date rollover at midnight WIB -> auto refresh EVERYTHING
      if (nextClock.dateKey !== lastDateRef.current) {
        lastDateRef.current = nextClock.dateKey;
        lastSlotRef.current = nextClock.threeHourSlotIndex;
        fetchTogel(nextClock.dateKey);
        fetchSports(true);
      } else if (nextClock.threeHourSlotIndex !== lastSlotRef.current) {
        // Every 3 hours -> auto refresh Toto Wuhan slot
        lastSlotRef.current = nextClock.threeHourSlotIndex;
        fetchTogel(nextClock.dateKey);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [fetchSports, fetchTogel]);

  const isTogel = activeView === 'togel';

  return (
    <div
      className={`relative min-h-screen flex flex-col transition-colors duration-200 ${
        isTogel
          ? 'bg-[#040B1D] text-white selection:bg-sky-500/35 selection:text-cyan-200'
          : 'bg-[#060E1F] text-[#F1F5F9] selection:bg-sky-500/30 selection:text-sky-200'
      }`}
    >
      {/* Full-viewport atmospheric backdrop: Soccer Stadium & Ball OR Glowing Togel Balls */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <img
          src={isTogel ? BG_TOGEL_URL : BG_FOOTBALL_URL}
          alt=""
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
            isTogel ? 'opacity-90 brightness-105' : 'opacity-72 brightness-95'
          }`}
        />
        <div
          className={`absolute inset-0 ${
            isTogel
              ? 'bg-gradient-to-b from-[#040B1E]/60 via-[#040D24]/48 to-[#030919]/78'
              : 'bg-gradient-to-b from-[#050D1E]/72 via-[#071329]/66 to-[#040A17]/84'
          }`}
        />
      </div>

      <TopNav activeView={activeView} onSelectView={setActiveView} />

      <main className="relative z-10 flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeView === 'beranda' && (
          <BerandaView
            clock={clock}
            sports={sports}
            sportsLoading={sportsLoading}
            sportsError={sportsError}
            onRetrySports={() => fetchSports(false)}
            togel={togel}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'prediksi' && (
          <PrediksiView
            clock={clock}
            sports={sports}
            loading={sportsLoading}
            error={sportsError}
            onRetry={() => fetchSports(true)}
          />
        )}

        {activeView === 'liveskor' && (
          <LiveSkorView
            clock={clock}
            sports={sports}
            loading={sportsLoading}
            error={sportsError}
            onRetry={() => fetchSports(true)}
            onOpenStandings={(leagueName) => {
              if (leagueName) setPreferredLeague(leagueName);
              setActiveView('klasemen');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'klasemen' && (
          <KlasemenView
            clock={clock}
            sports={sports}
            loading={sportsLoading}
            error={sportsError}
            onRetry={() => fetchSports(true)}
            preferredLeague={preferredLeague}
            onClearPreferredLeague={clearPreferredLeague}
          />
        )}

        {activeView === 'togel' && (
          <TogelView clock={clock} togel={togel} loading={togelLoading} />
        )}
      </main>

      <footer
        className={`relative z-10 border-t py-6 text-xs backdrop-blur-sm transition-colors ${
          isTogel
            ? 'border-sky-400/30 bg-[#040C20]/70 text-sky-200/80'
            : 'border-[#263E66]/80 bg-[#061022]/75 text-slate-300'
        }`}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>
            © 2026 MOLEKTOTO
          </span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('beranda')}
              className="hover:underline"
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => setActiveView('prediksi')}
              className="hover:underline"
            >
              Prediksi Bola
            </button>
            <button
              type="button"
              onClick={() => setActiveView('liveskor')}
              className="hover:underline"
            >
              Live Skor
            </button>
            <button
              type="button"
              onClick={() => setActiveView('klasemen')}
              className="hover:underline"
            >
              Klasemen
            </button>
            <button
              type="button"
              onClick={() => setActiveView('togel')}
              className={`hover:underline ${isTogel ? 'text-[#F59E0B]' : 'text-[#F59E0B]'}`}
            >
              Prediksi Togel
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

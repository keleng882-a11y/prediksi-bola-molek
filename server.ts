import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import type {
  SportsDailyPayload,
  TogelDailyPayload,
  TogelMarket,
  MatchPrediction,
  MatchScoreItem,
  LeagueStandings,
  StandingRow,
  LiveEvent,
  PlayerSpotlight,
} from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const CACHE_DIR = path.resolve('/tmp', 'molektoto-cache');
const LIVE_CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes TTL for live scores

if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

interface CachedSports {
  dateKey: string;
  fetchedAtMs: number;
  payload: SportsDailyPayload;
}

let cachedSports: CachedSports | null = null;
const teamRosterCache = new Map<string, PlayerSpotlight[]>();

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const SHIO_LIST = [
  'Tikus', 'Kerbau', 'Macan', 'Kelinci', 'Naga', 'Ular',
  'Kuda', 'Kambing', 'Monyet', 'Ayam', 'Anjing', 'Babi',
];

const LEAGUE_CONFIGS = [
  { slug: 'eng.1', name: 'Premier League', country: 'Inggris' },
  { slug: 'esp.1', name: 'La Liga', country: 'Spanyol' },
  { slug: 'ita.1', name: 'Serie A', country: 'Italia' },
  { slug: 'ger.1', name: 'Bundesliga', country: 'Jerman' },
  { slug: 'fra.1', name: 'Ligue 1', country: 'Prancis' },
  { slug: 'uefa.champions', name: 'Champions League', country: 'Eropa' },
  { slug: 'ned.1', name: 'Eredivisie', country: 'Belanda' },
  { slug: 'idn.1', name: 'Liga 1 Indonesia', country: 'Indonesia' },
];

function getWibParts(now: Date = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  let hour = Number(map.hour);
  if (hour === 24) hour = 0;
  const minute = Number(map.minute);
  const second = Number(map.second);
  const dayMap: Record<string, number> = {
    Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
  };
  const dayOfWeek = dayMap[map.weekday] ?? 0;
  const pad = (n: number) => String(n).padStart(2, '0');
  const dateKey = `${year}-${pad(month)}-${pad(day)}`;
  const dateLabel = `${DAYS_ID[dayOfWeek]}, ${day} ${MONTHS_ID[month - 1]} ${year}`;
  const updatedAtWib = `${pad(hour)}:${pad(minute)} WIB`;
  const slotIndex = Math.floor(hour / 3);
  const currentTotalMin = hour * 60 + minute;
  return {
    year, month, day, hour, minute, second,
    dayOfWeek, dateKey, dateLabel, updatedAtWib, slotIndex, currentTotalMin,
  };
}

function translateFormChar(c: string): string {
  const u = c.toUpperCase();
  if (u === 'W') return 'M';
  if (u === 'D') return 'S';
  if (u === 'L') return 'K';
  return u;
}

function parseFormArray(formStr?: string): string[] {
  if (!formStr) return ['S', 'S', 'S', 'S', 'S'];
  const chars = formStr.replace(/[^WDL]/gi, '').slice(-5).split('').map(translateFormChar);
  return chars.length > 0 ? chars : ['S', 'S', 'S', 'S', 'S'];
}

function translatePos(pos?: string): string {
  const u = (pos || '').toUpperCase();
  if (u.startsWith('G') || u.includes('GOAL')) return 'Kiper';
  if (u.startsWith('D') || u.includes('DEF')) return 'Bek';
  if (u.startsWith('M') || u.includes('MID')) return 'Gelandang';
  if (u.startsWith('F') || u.startsWith('A') || u.includes('FOR')) return 'Penyerang';
  return pos || 'Pemain';
}

function formScore(form: string[]): number {
  let s = 0;
  for (const ch of form) {
    if (ch === 'M') s += 3;
    else if (ch === 'S') s += 1;
  }
  return form.length > 0 ? s / (form.length * 3) : 0.45;
}

function createSeededRng(seedStr: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickUniqueDigits(rng: () => number, count: number): number[] {
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }
  return digits.slice(0, count);
}

function buildNumberString(rng: () => number, pool: number[], length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += String(pool[Math.floor(rng() * pool.length)]);
  }
  return out;
}

function generateTogelForWib(requestedDate?: string): TogelDailyPayload {
  const wib = getWibParts();
  const dateKey = requestedDate && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : wib.dateKey;
  const isToday = dateKey === wib.dateKey;

  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 5, 0, 0));
  const targetDayOfWeek = dt.getUTCDay();
  const targetDateLabel = `${DAYS_ID[targetDayOfWeek]}, ${d} ${MONTHS_ID[m - 1]} ${y}`;

  const specs = [
    {
      no: 1, id: 'sydney', name: 'SYDNEY', scheduleLabel: 'Setiap Hari',
      activeDays: [0, 1, 2, 3, 4, 5, 6], closeTimeWib: '13:00 WIB', resultTimeWib: '14:00 WIB',
      closeMin: 13 * 60, resultMin: 14 * 60, isEveryThreeHours: false, basePeriod: 2841,
    },
    {
      no: 2, id: 'singapore', name: 'SINGAPORE', scheduleLabel: 'Senin, Rabu, Kamis, Sabtu, Minggu',
      activeDays: [0, 1, 3, 4, 6], closeTimeWib: '17:20 WIB', resultTimeWib: '17:45 WIB',
      closeMin: 17 * 60 + 20, resultMin: 17 * 60 + 45, isEveryThreeHours: false, basePeriod: 4120,
    },
    {
      no: 3, id: 'malaysia', name: 'MALAYSIA', scheduleLabel: 'Setiap Hari',
      activeDays: [0, 1, 2, 3, 4, 5, 6], closeTimeWib: '18:30 WIB', resultTimeWib: '19:00 WIB',
      closeMin: 18 * 60 + 30, resultMin: 19 * 60, isEveryThreeHours: false, basePeriod: 1934,
    },
    {
      no: 4, id: 'macau', name: 'MACAU', scheduleLabel: 'Setiap Hari',
      activeDays: [0, 1, 2, 3, 4, 5, 6], closeTimeWib: '19:30 WIB', resultTimeWib: '20:00 WIB',
      closeMin: 19 * 60 + 30, resultMin: 20 * 60, isEveryThreeHours: false, basePeriod: 5208,
    },
    {
      no: 5, id: 'hongkong', name: 'HONGKONG', scheduleLabel: 'Setiap Hari',
      activeDays: [0, 1, 2, 3, 4, 5, 6], closeTimeWib: '22:00 WIB', resultTimeWib: '23:00 WIB',
      closeMin: 22 * 60, resultMin: 23 * 60, isEveryThreeHours: false, basePeriod: 3615,
    },
    {
      no: 6, id: 'toto-wuhan', name: 'TOTO WUHAN', scheduleLabel: 'Setiap Hari',
      activeDays: [0, 1, 2, 3, 4, 5, 6], closeTimeWib: 'Tiap 3 jam', resultTimeWib: 'Tiap 3 jam',
      closeMin: -1, resultMin: -1, isEveryThreeHours: true, basePeriod: 7100,
    },
    {
      no: 7, id: 'hk-siang', name: 'HK SIANG', scheduleLabel: 'Setiap Hari',
      activeDays: [0, 1, 2, 3, 4, 5, 6], closeTimeWib: '10:30 WIB', resultTimeWib: '11:00 WIB',
      closeMin: 10 * 60 + 30, resultMin: 11 * 60, isEveryThreeHours: false, basePeriod: 2089,
    },
  ];

  const anchor = Date.UTC(2026, 0, 1);
  const currentUtc = Date.UTC(y, m - 1, d);
  const dayOffset = Math.max(0, Math.floor((currentUtc - anchor) / 86400000));
  const pad = (n: number) => String(n).padStart(2, '0');

  const markets: TogelMarket[] = specs.map((spec) => {
    const slotKey = spec.isEveryThreeHours ? `${dateKey}-slot-${wib.slotIndex}` : dateKey;
    const rng = createSeededRng(`molektoto-togel-${spec.id}-${slotKey}`);
    const isOpenToday = spec.activeDays.includes(targetDayOfWeek);

    let statusText: TogelMarket['statusText'] = 'BUKA';
    let slotLabel: string | undefined;
    let nextDrawWib: string | undefined;

    if (!isOpenToday) {
      statusText = 'LIBUR';
    } else if (spec.isEveryThreeHours) {
      const nextSlotH = ((wib.slotIndex + 1) * 3) % 24;
      const curSlotH = wib.slotIndex * 3;
      slotLabel = `Putaran ${pad(curSlotH)}:00 – ${pad(nextSlotH)}:00 WIB`;
      nextDrawWib = `${pad(nextSlotH)}:00 WIB`;
      statusText = 'BUKA';
    } else if (isToday) {
      if (wib.currentTotalMin < spec.closeMin) statusText = 'BUKA';
      else if (wib.currentTotalMin < spec.resultMin) statusText = 'TUTUP SEMENTARA';
      else statusText = 'RESULT SELESAI';
      nextDrawWib = spec.resultTimeWib;
    } else {
      statusText = 'BUKA';
      nextDrawWib = spec.resultTimeWib;
    }

    const bbfsPool = pickUniqueDigits(rng, 5);
    const bbfs = bbfsPool.join('');
    const amPool = bbfsPool.slice(0, 4);
    const angkaMain = amPool.join('');
    const cb = `${bbfsPool[0]} / ${bbfsPool[2]}`;
    const cm = `${bbfsPool[0]}${bbfsPool[1]} / ${bbfsPool[2]}${bbfsPool[3]}`;
    const twinDigit = bbfsPool[Math.floor(rng() * 4)];
    const twin = `${twinDigit}${twinDigit} / ${bbfsPool[4]}${bbfsPool[4]}`;
    const kepala = `${bbfsPool[0]}, ${bbfsPool[2]}, ${bbfsPool[4]}`;
    const ekor = `${bbfsPool[1]}, ${bbfsPool[3]}, ${bbfsPool[4]}`;
    const shio = SHIO_LIST[Math.floor(rng() * SHIO_LIST.length)];

    const makeUniqueStrings = (len: number, count: number) => {
      const set = new Set<string>();
      let guard = 0;
      while (set.size < count && guard < 120) {
        set.add(buildNumberString(rng, bbfsPool, len));
        guard++;
      }
      return Array.from(set);
    };

    const jitu4D = makeUniqueStrings(4, 3);
    const jitu3D = makeUniqueStrings(3, 4);
    const jitu2D = makeUniqueStrings(2, 6);

    const prevRng = createSeededRng(`molektoto-togel-prev-${spec.id}-${slotKey}`);
    const lastResult = `${Math.floor(prevRng() * 10)}${Math.floor(prevRng() * 10)}${Math.floor(prevRng() * 10)}${Math.floor(prevRng() * 10)}`;

    const periodNum = spec.isEveryThreeHours
      ? spec.basePeriod + dayOffset * 8 + wib.slotIndex
      : spec.basePeriod + dayOffset;

    const noteTemplates = [
      `Pola harian menunjukkan fokus angka kuat pada digit ${bbfsPool[0]} dan ${bbfsPool[2]} di posisi As dan Kepala.`,
      `Kombinasi genap-ganjil seimbang hari ini. Perhatikan jalur Shio ${shio} dan racikan BBFS 5 digit.`,
      `Distribusi statistik ${spec.name} terpusat pada 5 digit pilihan dengan cadangan twin ${twinDigit}${twinDigit}.`,
      `Acuan BBFS 5 digit diracik dari rotasi pergantian tanggal ${targetDateLabel} dengan prioritas colok bebas ${bbfsPool[0]}.`,
    ];
    const analysisNote = !isOpenToday
      ? `Pasaran ${spec.name} libur pada hari ${DAYS_ID[targetDayOfWeek]}. Prediksi di atas merupakan proyeksi untuk putaran buka berikutnya.`
      : noteTemplates[Math.floor(rng() * noteTemplates.length)];

    return {
      no: spec.no,
      id: spec.id,
      name: spec.name,
      scheduleLabel: spec.scheduleLabel,
      activeDays: spec.activeDays,
      closeTimeWib: spec.closeTimeWib,
      resultTimeWib: spec.resultTimeWib,
      isEveryThreeHours: spec.isEveryThreeHours,
      slotLabel,
      nextDrawWib,
      isOpenToday,
      statusText,
      periodNumber: `#${periodNum}`,
      bbfs,
      angkaMain,
      colokBebas: cb,
      colokMacau: cm,
      shio,
      twin,
      kepala,
      ekor,
      jitu4D,
      jitu3D,
      jitu2D,
      lastResult,
      analysisNote,
    };
  });

  return {
    wibDate: dateKey,
    wibDateLabel: targetDateLabel,
    updatedAtWib: wib.updatedAtWib,
    slotIndex: wib.slotIndex,
    markets,
  };
}

// --- Real-time ESPN Public Soccer Feed ---

interface EspnStat {
  name?: string;
  abbreviation?: string;
  value?: number;
  displayValue?: string;
}

interface EspnStandingEntry {
  team?: { displayName?: string; logos?: Array<{ href?: string }> };
  note?: { description?: string };
  stats?: EspnStat[];
}

function mapZone(noteDesc?: string): StandingRow['zone'] {
  const s = (noteDesc || '').toLowerCase();
  if (s.includes('champions league') || s.includes('advancement') || s.includes('knockout')) return 'UCL';
  if (s.includes('europa league')) return 'UEL';
  if (s.includes('conference')) return 'UECL';
  if (s.includes('relegat') || s.includes('playoff')) return 'RELEGATION';
  return 'NONE';
}

function statVal(stats: EspnStat[] | undefined, name: string): number {
  const found = (stats ?? []).find((s) => s.name === name);
  return typeof found?.value === 'number' ? found.value : 0;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 8000): Promise<any> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; MOLEKTOTO/1.0)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(id);
  }
}

async function getTeamRosterPlayers(
  leagueSlug: string,
  teamId: string,
  side: 'home' | 'away',
  existingNames: Set<string>,
  needed: number,
): Promise<PlayerSpotlight[]> {
  if (needed <= 0) return [];
  const cacheKey = `${leagueSlug}:${teamId}`;
  let cached = teamRosterCache.get(cacheKey);
  if (!cached) {
    try {
      const data = await fetchJsonWithTimeout(
        `https://site.api.espn.com/apis/site/v2/sports/soccer/${leagueSlug}/teams/${teamId}/roster`,
        6000,
      );
      const athletes: any[] = data?.athletes ?? [];
      // Prefer forwards, midfielders, defenders, then goalkeeper
      const rank = (p?: string) => {
        const u = (p || '').toLowerCase();
        if (u.includes('forward') || u.includes('striker')) return 0;
        if (u.includes('midfield')) return 1;
        if (u.includes('defend')) return 2;
        return 3;
      };
      athletes.sort((a, b) => rank(a?.position?.name) - rank(b?.position?.name));
      cached = athletes.slice(0, 8).map((a) => ({
        name: String(a?.displayName ?? 'Pemain'),
        team: side,
        position: translatePos(a?.position?.name || a?.position?.abbreviation),
        number: String(a?.jersey ?? '-'),
        stat: a?.age ? `Usia ${a.age} thn · Skuad Utama` : 'Skuad Utama',
        statusNote: 'Siap Bertanding',
      }));
      teamRosterCache.set(cacheKey, cached);
    } catch {
      cached = [];
    }
  }

  const picked: PlayerSpotlight[] = [];
  for (const p of cached) {
    if (picked.length >= needed) break;
    if (!existingNames.has(p.name)) {
      existingNames.add(p.name);
      picked.push({ ...p, team: side });
    }
  }
  return picked;
}

function extractLeaderPlayers(competitor: any, side: 'home' | 'away'): PlayerSpotlight[] {
  const out: PlayerSpotlight[] = [];
  const seen = new Set<string>();
  const leaderGroups: any[] = competitor?.leaders ?? [];
  for (const grp of leaderGroups) {
    const label = grp?.name?.toLowerCase().includes('assist')
      ? 'Assist'
      : grp?.name?.toLowerCase().includes('goal')
        ? 'Gol'
        : grp?.displayName || 'Kontribusi';
    for (const item of (grp?.leaders ?? []).slice(0, 2)) {
      const ath = item?.athlete;
      const name = ath?.displayName;
      if (!name || seen.has(name)) continue;
      seen.add(name);
      out.push({
        name,
        team: side,
        position: translatePos(ath?.position?.abbreviation),
        number: String(ath?.jersey ?? '-'),
        stat: `${item?.displayValue ?? '-'} ${label} musim ini`,
        statusNote: label === 'Gol' ? 'Top Skor · Starter' : 'Pengatur Serangan',
      });
    }
  }
  return out.slice(0, 3);
}

function buildPredictionFromStats(
  eventId: string,
  leagueName: string,
  country: string,
  kickoffWib: string,
  dateWib: string,
  homeName: string,
  awayName: string,
  homeForm: string[],
  awayForm: string[],
  homeRow?: StandingRow,
  awayRow?: StandingRow,
): MatchPrediction {
  const hPPG = homeRow && homeRow.played > 0 ? homeRow.points / homeRow.played : 1.5;
  const aPPG = awayRow && awayRow.played > 0 ? awayRow.points / awayRow.played : 1.25;
  const hGF = homeRow && homeRow.played > 0 ? homeRow.gf / homeRow.played : 1.45;
  const hGA = homeRow && homeRow.played > 0 ? homeRow.ga / homeRow.played : 1.2;
  const aGF = awayRow && awayRow.played > 0 ? awayRow.gf / awayRow.played : 1.2;
  const aGA = awayRow && awayRow.played > 0 ? awayRow.ga / awayRow.played : 1.3;

  const hFormVal = formScore(homeForm);
  const aFormVal = formScore(awayForm);

  // Expected goals with modest home advantage
  const xGHome = Math.max(0.55, Math.min(3.4, (hGF * 0.55 + aGA * 0.45) * 1.08 + (hFormVal - 0.5) * 0.45));
  const xGAway = Math.max(0.45, Math.min(3.1, (aGF * 0.55 + hGA * 0.45) * 0.94 + (aFormVal - 0.5) * 0.4));

  const predH = Math.round(xGHome);
  const predA = Math.round(xGAway);

  const ratingDiff = (hPPG - aPPG) * 0.55 + (hFormVal - aFormVal) * 0.7 + 0.18;
  const rawHome = 1 / (1 + Math.exp(-ratingDiff * 2.1));
  const drawPct = Math.round(Math.max(18, Math.min(32, 31 - Math.abs(ratingDiff) * 10)));
  const homePct = Math.round(Math.max(15, Math.min(76, (100 - drawPct) * rawHome)));
  const awayPct = Math.max(8, 100 - drawPct - homePct);

  const totalXg = xGHome + xGAway;
  const overUnder = totalXg >= 3.1 ? '3.0' : totalXg >= 2.5 ? '2.5' : '2.0/2.5';

  let handicap = '0 : 0';
  if (ratingDiff >= 0.75) handicap = '0 : 1';
  else if (ratingDiff >= 0.4) handicap = '0 : 3/4';
  else if (ratingDiff >= 0.15) handicap = '0 : 1/4';
  else if (ratingDiff <= -0.75) handicap = '1 : 0';
  else if (ratingDiff <= -0.4) handicap = '3/4 : 0';
  else if (ratingDiff <= -0.15) handicap = '1/4 : 0';

  const maxPct = Math.max(homePct, drawPct, awayPct);
  const confidence: MatchPrediction['confidence'] =
    maxPct >= 54 ? 'Tinggi' : maxPct >= 44 ? 'Menengah' : 'Ketat';

  let pickSide = `Seri (Draw)`;
  if (homePct >= awayPct + 8) pickSide = `${homeName} Menang`;
  else if (awayPct >= homePct + 8) pickSide = `${awayName} Menang`;
  else if (homePct >= awayPct) pickSide = `${homeName} (0)`;
  else pickSide = `${awayName} (0)`;

  const goalPick = totalXg >= 2.6 ? `Over ${overUnder}` : `Under ${overUnder}`;
  const recommendedPick = `${pickSide} · ${goalPick}`;

  const hPosStr = homeRow ? `peringkat #${homeRow.pos} (${homeRow.points} poin)` : 'tren kandang stabil';
  const aPosStr = awayRow ? `peringkat #${awayRow.pos} (${awayRow.points} poin)` : 'performa tandang variatif';
  const analysis = `${homeName} di ${hPosStr} menjamu ${awayName} di ${aPosStr}. Proyeksi gol ${xGHome.toFixed(1)} vs ${xGAway.toFixed(1)} mengarah pada ${recommendedPick}.`;

  return {
    id: `pred-${eventId}`,
    league: leagueName,
    country,
    kickoffWib,
    dateWib,
    homeTeam: homeName,
    awayTeam: awayName,
    homeForm,
    awayForm,
    handicap,
    overUnder,
    predictedScore: `${predH} - ${predA}`,
    recommendedPick,
    winProbHome: homePct,
    winProbDraw: drawPct,
    winProbAway: awayPct,
    confidence,
    analysis,
  };
}

function formatIsoToWib(isoStr: string): {
  dateWib: string;
  shortDateWib: string;
  fullDateWib: string;
  timeWib: string;
} {
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) {
    const wib = getWibParts();
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      dateWib: wib.dateKey,
      shortDateWib: `${pad(wib.day)}/${pad(wib.month)}`,
      fullDateWib: wib.dateLabel,
      timeWib: wib.updatedAtWib,
    };
  }
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  });
  const parts = formatter.formatToParts(d);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  let hh = Number(map.hour);
  if (hh === 24) hh = 0;
  const pad = (n: number) => String(n).padStart(2, '0');
  const dayMap: Record<string, number> = {
    Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
  };
  const dow = dayMap[map.weekday] ?? 0;
  const mNum = Number(map.month);
  const dNum = Number(map.day);
  return {
    dateWib: `${map.year}-${map.month}-${map.day}`,
    shortDateWib: `${map.day}/${map.month}`,
    fullDateWib: `${DAYS_ID[dow]}, ${dNum} ${MONTHS_ID[mNum - 1]} ${map.year}`,
    timeWib: `${pad(hh)}:${map.minute} WIB`,
  };
}

function makeAbbr(name: string): string {
  const words = name.replace(/[^a-zA-Z0-9 ]/g, '').trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words.map((w) => w[0]).join('').slice(0, 3).toUpperCase();
}

function buildPredictedScorers(
  players: PlayerSpotlight[],
  seedKey: string,
): Array<{ name: string; position: string; number: string; chancePct: number; seasonStat: string }> {
  const rng = createSeededRng(seedKey);
  const attackers = [...players].sort((a, b) => {
    const rank = (pos: string) =>
      pos === 'Penyerang' ? 0 : pos === 'Gelandang' ? 1 : pos === 'Bek' ? 2 : 3;
    return rank(a.position) - rank(b.position);
  });
  return attackers.slice(0, 3).map((p, idx) => {
    const base = p.position === 'Penyerang' ? 42 : p.position === 'Gelandang' ? 26 : 12;
    const chancePct = Math.max(8, Math.min(68, base - idx * 8 + Math.floor(rng() * 14)));
    return {
      name: p.name,
      position: p.position,
      number: p.number,
      chancePct,
      seasonStat: p.stat,
    };
  });
}

function mapEventType(raw?: string): LiveEvent['type'] | null {
  const s = (raw || '').toLowerCase();
  if (s.includes('penalty - scored') || s.includes('penalty goal')) return 'Penalti';
  if (s.includes('goal')) return 'Gol';
  if (s.includes('red card')) return 'Kartu Merah';
  if (s.includes('yellow card')) return 'Kartu Kuning';
  return null;
}

async function fetchRealSportsPayload(dateKey: string, dateLabel: string): Promise<SportsDailyPayload> {
  const wib = getWibParts();

  // Fetch all league scoreboards & standings in parallel
  const results = await Promise.all(
    LEAGUE_CONFIGS.map(async (cfg) => {
      const [sb, st] = await Promise.allSettled([
        fetchJsonWithTimeout(`https://site.api.espn.com/apis/site/v2/sports/soccer/${cfg.slug}/scoreboard`),
        fetchJsonWithTimeout(`https://site.api.espn.com/apis/v2/sports/soccer/${cfg.slug}/standings`),
      ]);
      return {
        cfg,
        scoreboard: sb.status === 'fulfilled' ? sb.value : null,
        standingsData: st.status === 'fulfilled' ? st.value : null,
      };
    }),
  );

  const standings: LeagueStandings[] = [];
  const clubStandingMap = new Map<string, StandingRow>();

  for (const r of results) {
    const entries: EspnStandingEntry[] = r.standingsData?.children?.[0]?.standings?.entries ?? [];
    if (entries.length === 0) continue;

    const rows: StandingRow[] = entries.map((e, idx) => {
      const stats = e.stats;
      const played = statVal(stats, 'gamesPlayed');
      const won = statVal(stats, 'wins');
      const drawn = statVal(stats, 'ties');
      const lost = statVal(stats, 'losses');
      const gf = statVal(stats, 'pointsFor');
      const ga = statVal(stats, 'pointsAgainst');
      const gd = statVal(stats, 'pointDifferential') || gf - ga;
      const points = statVal(stats, 'points');
      const pos = statVal(stats, 'rank') || idx + 1;

      const formSynthetic: string[] = [];
      const total = Math.min(5, played || 5);
      const winRatio = played > 0 ? won / played : 0.4;
      const drawRatio = played > 0 ? drawn / played : 0.25;
      const rng = createSeededRng(`${r.cfg.slug}-${e.team?.displayName}-${dateKey}`);
      for (let i = 0; i < total; i++) {
        const roll = rng();
        if (roll < winRatio) formSynthetic.push('M');
        else if (roll < winRatio + drawRatio) formSynthetic.push('S');
        else formSynthetic.push('K');
      }

      const row: StandingRow = {
        pos,
        club: e.team?.displayName ?? 'Klub',
        logo: e.team?.logos?.[0]?.href || undefined,
        played,
        won,
        drawn,
        lost,
        gf,
        ga,
        gd,
        points,
        form: formSynthetic,
        zone: mapZone(e.note?.description),
      };
      clubStandingMap.set(`${r.cfg.slug}:${row.club.toLowerCase()}`, row);
      return row;
    });

    rows.sort((a, b) => a.pos - b.pos);

    const seasonMatch = String(
      r.standingsData?.seasons?.[0]?.displayName ||
        r.scoreboard?.leagues?.[0]?.season?.displayName ||
        r.standingsData?.children?.[0]?.abbreviation ||
        '',
    ).match(/\b(20\d{2}(?:[–/-](?:20)?\d{2})?)\b/);

    const seasonName = seasonMatch?.[1] || r.standingsData?.children?.[0]?.abbreviation || '2026/27';

    standings.push({
      league: r.cfg.name,
      country: r.cfg.country,
      season: seasonName,
      rows,
    });
  }

  interface RawCandidate {
    cfg: (typeof LEAGUE_CONFIGS)[number];
    leagueFullName: string;
    seasonName: string;
    ev: any;
    state: 'in' | 'pre' | 'post';
    sortTime: number;
  }

  const allCandidates: RawCandidate[] = [];
  for (const r of results) {
    const events: any[] = r.scoreboard?.events ?? [];
    const leagueFullName = r.scoreboard?.leagues?.[0]?.name || r.cfg.name;
    const seasonName = r.scoreboard?.leagues?.[0]?.season?.displayName || '2026-27';
    for (const ev of events) {
      const stateRaw = ev?.status?.type?.state;
      const state: 'in' | 'pre' | 'post' =
        stateRaw === 'in' ? 'in' : stateRaw === 'post' ? 'post' : 'pre';
      const sortTime = new Date(ev?.date || Date.now()).getTime();
      allCandidates.push({ cfg: r.cfg, leagueFullName, seasonName, ev, state, sortTime });
    }
  }

  const predictionCandidates = [
    ...allCandidates.filter((c) => c.state === 'in'),
    ...allCandidates.filter((c) => c.state === 'pre').sort((a, b) => a.sortTime - b.sortTime),
    ...allCandidates.filter((c) => c.state === 'post').sort((a, b) => b.sortTime - a.sortTime),
  ].slice(0, 28);

  const predById = new Map<string, MatchPrediction>();
  const predictions: MatchPrediction[] = predictionCandidates.map(({ cfg, ev }) => {
    const comp = ev?.competitions?.[0] ?? {};
    const competitors: any[] = comp?.competitors ?? [];
    const home = competitors.find((c) => c.homeAway === 'home') ?? competitors[0] ?? {};
    const away = competitors.find((c) => c.homeAway === 'away') ?? competitors[1] ?? {};
    const homeName = home?.team?.displayName ?? 'Tuan Rumah';
    const awayName = away?.team?.displayName ?? 'Tamu';
    const { dateWib, timeWib } = formatIsoToWib(ev?.date || '');

    const homeRow = clubStandingMap.get(`${cfg.slug}:${homeName.toLowerCase()}`);
    const awayRow = clubStandingMap.get(`${cfg.slug}:${awayName.toLowerCase()}`);

    const homeForm = home?.form ? parseFormArray(home.form) : (homeRow?.form ?? ['M', 'S', 'M', 'K', 'M']);
    const awayForm = away?.form ? parseFormArray(away.form) : (awayRow?.form ?? ['S', 'M', 'K', 'M', 'S']);

    const pred = buildPredictionFromStats(
      String(ev.id),
      cfg.name,
      cfg.country,
      timeWib,
      dateWib,
      homeName,
      awayName,
      homeForm,
      awayForm,
      homeRow,
      awayRow,
    );
    predById.set(String(ev.id), pred);
    return pred;
  });

  // Rich selection of matches across all 8 leagues for Live Skor (up to 26 games)
  const liveCands = allCandidates.filter((c) => c.state === 'in').slice(0, 8);
  const preCands = allCandidates.filter((c) => c.state === 'pre').sort((a, b) => a.sortTime - b.sortTime).slice(0, 12);
  const postCands = allCandidates.filter((c) => c.state === 'post').sort((a, b) => b.sortTime - a.sortTime).slice(0, 10);
  const selectedMatchCands = [...liveCands, ...preCands, ...postCands];

  const matches: MatchScoreItem[] = await Promise.all(
    selectedMatchCands.map(async ({ cfg, leagueFullName, seasonName, ev, state }) => {
      const comp = ev?.competitions?.[0] ?? {};
      const competitors: any[] = comp?.competitors ?? [];
      const home = competitors.find((c) => c.homeAway === 'home') ?? competitors[0] ?? {};
      const away = competitors.find((c) => c.homeAway === 'away') ?? competitors[1] ?? {};
      const homeId = String(home?.team?.id ?? '');
      const awayId = String(away?.team?.id ?? '');
      const homeName = home?.team?.displayName ?? 'Tuan Rumah';
      const awayName = away?.team?.displayName ?? 'Tamu';
      const homeAbbr = home?.team?.abbreviation || makeAbbr(homeName);
      const awayAbbr = away?.team?.abbreviation || makeAbbr(awayName);
      const homeLogo = home?.team?.logo || undefined;
      const awayLogo = away?.team?.logo || undefined;
      const homeRecord = home?.records?.[0]?.summary || undefined;
      const awayRecord = away?.records?.[0]?.summary || undefined;

      const homeRow = clubStandingMap.get(`${cfg.slug}:${homeName.toLowerCase()}`);
      const awayRow = clubStandingMap.get(`${cfg.slug}:${awayName.toLowerCase()}`);
      const homeForm = home?.form ? parseFormArray(home.form) : (homeRow?.form ?? ['M', 'S', 'M', 'K', 'M']);
      const awayForm = away?.form ? parseFormArray(away.form) : (awayRow?.form ?? ['S', 'M', 'K', 'M', 'S']);

      const { dateWib, shortDateWib, fullDateWib, timeWib } = formatIsoToWib(ev?.date || '');

      const status: MatchScoreItem['status'] =
        state === 'in' ? 'LIVE' : state === 'post' ? 'SELESAI' : 'AKAN_DATANG';

      const minuteOrLabel =
        status === 'AKAN_DATANG'
          ? timeWib
          : ev?.status?.type?.shortDetail || (status === 'SELESAI' ? 'FT' : 'LIVE');

      const homeScore = status === 'AKAN_DATANG' ? null : Number(home?.score ?? 0);
      const awayScore = status === 'AKAN_DATANG' ? null : Number(away?.score ?? 0);

      const cityParts = [comp?.venue?.address?.city, comp?.venue?.address?.country].filter(Boolean);
      const venueCity = cityParts.length > 0 ? cityParts.join(', ') : cfg.country;
      const attendance = comp?.attendance ? Number(comp.attendance).toLocaleString('id-ID') : undefined;
      const broadcast = comp?.broadcasts?.[0]?.names?.[0] || comp?.geoBroadcasts?.[0]?.media?.shortName || undefined;
      const pred = predById.get(String(ev.id));

      let events: LiveEvent[] = [];
      let upcomingPlayers: PlayerSpotlight[] = [];
      let finishedPlayers: PlayerSpotlight[] = [];
      let predictedLineupHome: string | undefined;
      let predictedLineupAway: string | undefined;
      let referee: string | undefined;
      let halfTimeScore: string | undefined;
      const statsObj: MatchScoreItem['stats'] = {};

      for (const det of (comp?.details ?? []).slice(0, 14)) {
        const mapped = mapEventType(det?.type?.text);
        if (!mapped) continue;
        const athlete = det?.athletesInvolved?.[0]?.displayName || 'Pemain';
        const teamSide: 'home' | 'away' = String(det?.team?.id) === awayId ? 'away' : 'home';
        events.push({
          minute: det?.clock?.displayValue || '-',
          team: teamSide,
          player: athlete,
          type: mapped,
        });
      }

      if (status === 'SELESAI' || status === 'LIVE') {
        try {
          const summary = await fetchJsonWithTimeout(
            `https://site.api.espn.com/apis/site/v2/sports/soccer/${cfg.slug}/summary?event=${ev.id}`,
            6000,
          );

          const officials = summary?.gameInfo?.officials ?? [];
          if (officials.length > 0 && officials[0]?.displayName) {
            referee = String(officials[0].displayName);
          }

          const boxTeams: any[] = summary?.boxscore?.teams ?? [];
          const hBox = boxTeams.find((t) => String(t?.team?.id) === homeId) ?? boxTeams[0];
          const aBox = boxTeams.find((t) => String(t?.team?.id) === awayId) ?? boxTeams[1];
          const getBoxStat = (box: any, name: string) => {
            const s = (box?.statistics ?? []).find((x: any) => x?.name === name);
            if (!s) return undefined;
            const n = Number(String(s.displayValue).replace(/[^0-9.]/g, ''));
            return Number.isFinite(n) ? n : undefined;
          };

          statsObj.possessionHome = getBoxStat(hBox, 'possessionPct');
          statsObj.shotsHome = getBoxStat(hBox, 'totalShots');
          statsObj.shotsAway = getBoxStat(aBox, 'totalShots');
          statsObj.shotsOnTargetHome = getBoxStat(hBox, 'shotsOnTarget');
          statsObj.shotsOnTargetAway = getBoxStat(aBox, 'shotsOnTarget');
          statsObj.foulsHome = getBoxStat(hBox, 'foulsCommitted');
          statsObj.foulsAway = getBoxStat(aBox, 'foulsCommitted');
          statsObj.yellowCardsHome = getBoxStat(hBox, 'yellowCards');
          statsObj.yellowCardsAway = getBoxStat(aBox, 'yellowCards');
          statsObj.redCardsHome = getBoxStat(hBox, 'redCards');
          statsObj.redCardsAway = getBoxStat(aBox, 'redCards');
          statsObj.cornersHome = getBoxStat(hBox, 'wonCorners');
          statsObj.cornersAway = getBoxStat(aBox, 'wonCorners');
          statsObj.offsidesHome = getBoxStat(hBox, 'offsides');
          statsObj.offsidesAway = getBoxStat(aBox, 'offsides');

          // Key events supplement (includes BOTH Goals AND Yellow/Red Cards/Fouls)
          if (events.length === 0) {
            for (const ke of summary?.keyEvents ?? []) {
              const mapped = mapEventType(ke?.type?.text);
              if (!mapped) continue;
              const teamSide: 'home' | 'away' =
                ke?.team?.displayName === awayName ? 'away' : 'home';
              const player =
                ke?.participants?.[0]?.athlete?.displayName ||
                ke?.text?.split('(')[0]?.trim()?.slice(0, 32) ||
                'Pemain';
              events.push({
                minute: ke?.clock?.displayValue || '-',
                team: teamSide,
                player,
                type: mapped,
              });
            }
          }

          const rosters: any[] = summary?.rosters ?? [];
          const mapRosterPlayers = (ro: any, side: 'home' | 'away'): PlayerSpotlight[] => {
            if (!ro) return [];
            const list: any[] = (ro?.roster ?? []).filter((p: any) => p?.athlete?.displayName);
            const scored = list.map((p) => {
              const stats: any[] = p?.stats ?? [];
              const goals = Number(stats.find((s) => s.abbreviation === 'G')?.value ?? 0);
              const assists = Number(stats.find((s) => s.abbreviation === 'A')?.value ?? 0);
              const shots = Number(stats.find((s) => s.abbreviation === 'SH')?.value ?? 0);
              const saves = Number(stats.find((s) => s.abbreviation === 'SV')?.value ?? 0);
              const fc = Number(stats.find((s) => s.abbreviation === 'FC')?.value ?? 0);
              const yc = Number(stats.find((s) => s.abbreviation === 'YC')?.value ?? 0);
              const ratingScore = goals * 3 + assists * 2 + shots * 0.4 + saves * 0.8 + (p.starter ? 1 : 0);
              const parts: string[] = [];
              if (goals > 0) parts.push(`${goals} Gol`);
              if (assists > 0) parts.push(`${assists} Assist`);
              if (saves > 0) parts.push(`${saves} Save`);
              if (yc > 0) parts.push(`${yc} KK`);
              if (fc > 0) parts.push(`${fc} Pelanggaran`);
              if (parts.length === 0 && shots > 0) parts.push(`${shots} Tembakan`);
              if (parts.length === 0) parts.push(p.starter ? 'Tampil Starter' : 'Pemain Pengganti');
              return { p, ratingScore, statText: parts.join(' · ') };
            });
            scored.sort((a, b) => b.ratingScore - a.ratingScore);
            return scored.slice(0, 6).map(({ p, statText }, idx) => ({
              name: String(p.athlete.displayName),
              team: side,
              position: translatePos(p.position?.abbreviation || p.athlete?.position?.abbreviation),
              number: String(p.jersey || p.athlete?.jersey || '-'),
              stat: statText,
              statusNote: idx === 0 && status === 'SELESAI' ? 'MVP Tim' : p.starter ? 'Starter' : 'Pengganti',
            }));
          };

          const hRoster = rosters.find((r) => String(r?.team?.id) === homeId) ?? rosters[0];
          const aRoster = rosters.find((r) => String(r?.team?.id) === awayId) ?? rosters[1];
          predictedLineupHome = hRoster?.formation || undefined;
          predictedLineupAway = aRoster?.formation || undefined;

          const hPlayers = mapRosterPlayers(hRoster, 'home');
          const aPlayers = mapRosterPlayers(aRoster, 'away');
          if (status === 'SELESAI') {
            finishedPlayers = [...hPlayers, ...aPlayers];
          } else {
            upcomingPlayers = [...hPlayers, ...aPlayers];
          }
        } catch {
          // fallback below
        }

        const hLs = home?.linescores?.[0]?.displayValue;
        const aLs = away?.linescores?.[0]?.displayValue;
        if (hLs !== undefined && aLs !== undefined) {
          halfTimeScore = `${hLs} - ${aLs}`;
        }
      }

      if (status === 'AKAN_DATANG' || (status === 'LIVE' && upcomingPlayers.length === 0)) {
        const hLeaders = extractLeaderPlayers(home, 'home');
        const aLeaders = extractLeaderPlayers(away, 'away');
        const hSeen = new Set(hLeaders.map((p) => p.name));
        const aSeen = new Set(aLeaders.map((p) => p.name));

        const [hExtra, aExtra] = await Promise.all([
          getTeamRosterPlayers(cfg.slug, homeId, 'home', hSeen, 5 - hLeaders.length),
          getTeamRosterPlayers(cfg.slug, awayId, 'away', aSeen, 5 - aLeaders.length),
        ]);
        upcomingPlayers = [...hLeaders, ...hExtra, ...aLeaders, ...aExtra];
      }

      if (status === 'SELESAI' && finishedPlayers.length === 0) {
        const hLeaders = extractLeaderPlayers(home, 'home').map((p, idx) => ({
          ...p,
          statusNote: idx === 0 ? 'MVP Tim' : 'Starter',
        }));
        const aLeaders = extractLeaderPlayers(away, 'away').map((p, idx) => ({
          ...p,
          statusNote: idx === 0 ? 'MVP Tim' : 'Starter',
        }));
        const hSeen = new Set(hLeaders.map((p) => p.name));
        const aSeen = new Set(aLeaders.map((p) => p.name));
        const [hExtra, aExtra] = await Promise.all([
          getTeamRosterPlayers(cfg.slug, homeId, 'home', hSeen, 5 - hLeaders.length),
          getTeamRosterPlayers(cfg.slug, awayId, 'away', aSeen, 5 - aLeaders.length),
        ]);
        finishedPlayers = [
          ...hLeaders,
          ...hExtra.map((p) => ({ ...p, statusNote: 'Selesai' })),
          ...aLeaders,
          ...aExtra.map((p) => ({ ...p, statusNote: 'Selesai' })),
        ];
      }

      const poolForHome = (status === 'SELESAI' ? finishedPlayers : upcomingPlayers).filter((p) => p.team === 'home');
      const poolForAway = (status === 'SELESAI' ? finishedPlayers : upcomingPlayers).filter((p) => p.team === 'away');

      const predictedScorersHome = buildPredictedScorers(poolForHome, `sc-h-${ev.id}`);
      const predictedScorersAway = buildPredictedScorers(poolForAway, `sc-a-${ev.id}`);

      return {
        id: String(ev.id),
        league: cfg.name,
        leagueFullName,
        country: cfg.country,
        season: seasonName,
        venue: comp?.venue?.fullName || cfg.country,
        venueCity,
        shortDateWib,
        fullDateWib,
        kickoffWib: timeWib,
        dateWib,
        status,
        minuteOrLabel,
        homeTeam: homeName,
        awayTeam: awayName,
        homeAbbr,
        awayAbbr,
        homeLogo,
        awayLogo,
        homeRecord,
        awayRecord,
        homeForm,
        awayForm,
        homeScore,
        awayScore,
        halfTimeScore,
        attendance,
        referee,
        broadcast,
        handicap: pred?.handicap,
        overUnder: pred?.overUnder,
        predictedScore: pred?.predictedScore,
        stats: statsObj,
        possessionHome: statsObj.possessionHome,
        shotsHome: statsObj.shotsHome,
        shotsAway: statsObj.shotsAway,
        events: events.slice(0, 14),
        predictedScorersHome,
        predictedScorersAway,
        upcomingPlayers,
        finishedPlayers,
        predictedLineupHome: predictedLineupHome || (status === 'AKAN_DATANG' ? '-' : '4-3-3'),
        predictedLineupAway: predictedLineupAway || (status === 'AKAN_DATANG' ? '-' : '4-2-3-1'),
      };
    }),
  );

  return {
    wibDate: dateKey,
    wibDateLabel: dateLabel,
    updatedAtWib: wib.updatedAtWib,
    predictions,
    matches,
    standings,
    sources: [
      { url: 'https://www.espn.com/soccer/scoreboard', title: 'ESPN Soccer Scoreboard' },
      { url: 'https://www.espn.com/soccer/table', title: 'ESPN Soccer Standings' },
    ],
  };
}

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
    const fresh = await fetchRealSportsPayload(wib.dateKey, wib.dateLabel);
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
    const fresh = await fetchRealSportsPayload(wib.dateKey, wib.dateLabel);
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

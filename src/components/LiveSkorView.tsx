import { useMemo, useState } from 'react';
import {
  Award,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  MapPin,
  Search,
  Shield,
  Star,
  Table2,
  Trophy,
  Tv,
  Users,
  AlertTriangle,
  Target,
} from 'lucide-react';
import type { LeagueStandings, MatchScoreItem, PlayerSpotlight, SportsDailyPayload } from '../types';
import type { WibClockInfo } from '../utils/wib';
import { DataErrorState, DataLoadingSkeleton, FormStrip } from './FormBadges';
import MenuBanner from './MenuBanner';
import LIVE_BANNER_URL from '../assets/images/banner_live_skor_1798127343449.jpg';
import PLAYER_STRIKER_URL from '../assets/images/card_player_striker_1798214669379.jpg';
import PLAYER_MIDFIELD_URL from '../assets/images/card_player_midfield_1798214669852.jpg';
import PLAYER_KEEPER_URL from '../assets/images/card_player_keeper_1798214669508.jpg';

const LIVE_PLAYER_ARTS = [PLAYER_STRIKER_URL, PLAYER_MIDFIELD_URL, PLAYER_KEEPER_URL];

interface LiveSkorViewProps {
  clock: WibClockInfo;
  sports: SportsDailyPayload | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenStandings: (leagueName?: string) => void;
}

type MatchTab = 'info' | 'summary' | 'stats' | 'lineups' | 'table' | 'h2h';

const FAV_STORAGE_KEY = 'molektoto_fav_matches';

function loadFavorites(): Set<string> {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function saveFavorites(set: Set<string>) {
  try {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // ignore
  }
}

function ClubLogo({
  src,
  alt,
  abbr,
}: {
  src?: string;
  alt: string;
  abbr: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#2C3F59] bg-[#131F30] font-mono-num text-[10px] font-bold text-slate-200">
        {abbr.slice(0, 3)}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-7 w-7 shrink-0 object-contain"
    />
  );
}

function StatBar({
  label,
  homeVal,
  awayVal,
  suffix = '',
}: {
  label: string;
  homeVal: number;
  awayVal: number;
  suffix?: string;
}) {
  const total = homeVal + awayVal;
  const homePct = total > 0 ? Math.round((homeVal / total) * 100) : 50;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono-num font-bold text-white w-14 text-left">
          {homeVal}{suffix}
        </span>
        <span className="text-slate-300 font-medium text-center">{label}</span>
        <span className="font-mono-num font-bold text-white w-14 text-right">
          {awayVal}{suffix}
        </span>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-[#172235]">
        <div
          style={{ width: `${homePct}%` }}
          className="h-full bg-sky-500 transition-all duration-300"
        />
        <div
          style={{ width: `${100 - homePct}%` }}
          className="h-full bg-sky-500/80 transition-all duration-300"
        />
      </div>
    </div>
  );
}

function LineupPlayerRow({
  player,
  teamName,
  isFinished,
}: {
  player: PlayerSpotlight;
  teamName: string;
  isFinished: boolean;
}) {
  const isMvp = isFinished && player.statusNote.toLowerCase().includes('mvp');
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 ${
        isMvp
          ? 'border-sky-500/45 bg-sky-500/[0.08]'
          : 'border-[#2B436B] bg-[#0F1D38]'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border font-mono-num text-xs font-bold ${
            isMvp
              ? 'border-sky-400/50 bg-sky-500/20 text-cyan-300'
              : 'border-[#2B3E5A] bg-[#131F31] text-slate-200'
          }`}
        >
          {player.number || '-'}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold text-white">
              {player.name}
            </span>
            {isMvp && <Award className="h-3.5 w-3.5 text-sky-400 shrink-0" />}
          </div>
          <div className="text-[11px] text-slate-300 truncate">
            {teamName} · {player.position}
          </div>
        </div>
      </div>

      <div className="text-right shrink-0">
        <div className="font-mono-num text-xs font-medium text-cyan-300">
          {player.stat}
        </div>
        <div className="text-[10px] text-slate-300">{player.statusNote}</div>
      </div>
    </div>
  );
}

function MatchAccordionDetail({
  match,
  standings,
  onOpenStandings,
}: {
  match: MatchScoreItem;
  standings?: LeagueStandings;
  onOpenStandings: (leagueName?: string) => void;
}) {
  const [tab, setTab] = useState<MatchTab>('info');
  const isFinished = match.status === 'SELESAI';
  const isUpcoming = match.status === 'AKAN_DATANG';

  const goalEvents = match.events.filter((e) => e.type === 'Gol' || e.type === 'Penalti');
  const foulEvents = match.events.filter(
    (e) => e.type === 'Kartu Kuning' || e.type === 'Kartu Merah',
  );

  const homePlayers = (isFinished ? match.finishedPlayers : match.upcomingPlayers).filter(
    (p) => p.team === 'home',
  );
  const awayPlayers = (isFinished ? match.finishedPlayers : match.upcomingPlayers).filter(
    (p) => p.team === 'away',
  );

  const tabs: Array<{ id: MatchTab; label: string }> = [
    { id: 'info', label: 'Info' },
    { id: 'summary', label: 'Summary' },
    { id: 'stats', label: 'Stats' },
    { id: 'lineups', label: 'Line-ups' },
    { id: 'table', label: 'Table' },
    { id: 'h2h', label: 'H2H' },
  ];

  const miniTableRows = useMemo(() => {
    if (!standings) return [];
    const hIdx = standings.rows.findIndex(
      (r) => r.club.toLowerCase() === match.homeTeam.toLowerCase(),
    );
    const aIdx = standings.rows.findIndex(
      (r) => r.club.toLowerCase() === match.awayTeam.toLowerCase(),
    );
    if (hIdx === -1 && aIdx === -1) return standings.rows.slice(0, 8);
    const wanted = new Set<number>();
    standings.rows.slice(0, 4).forEach((_, i) => wanted.add(i));
    if (hIdx !== -1) {
      for (let i = Math.max(0, hIdx - 1); i <= Math.min(standings.rows.length - 1, hIdx + 1); i++) {
        wanted.add(i);
      }
    }
    if (aIdx !== -1) {
      for (let i = Math.max(0, aIdx - 1); i <= Math.min(standings.rows.length - 1, aIdx + 1); i++) {
        wanted.add(i);
      }
    }
    return Array.from(wanted)
      .sort((a, b) => a - b)
      .map((i) => standings.rows[i]);
  }, [standings, match.homeTeam, match.awayTeam]);

  return (
    <div className="border-t border-[#2B436B] bg-[#0A1529]">
      {/* Tab bar matching inspiration screenshot */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#1A293F] px-4 sm:px-6">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`relative px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active ? 'text-white' : 'text-slate-300 hover:text-slate-200'
              }`}
            >
              {t.label}
              {active && (
                <span className="absolute inset-x-1 bottom-0 h-[2px] bg-amber-400 rounded-t" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="p-4 sm:p-6">
        {/* INFO — 3x2 grid matching screenshot */}
        {tab === 'info' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] p-4 flex items-start gap-3">
              <Trophy className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-300">Liga & Kompetisi</div>
                <div className="mt-1 text-sm font-bold text-white">{match.leagueFullName}</div>
                <div className="text-xs text-slate-300 mt-0.5">Musim {match.season}</div>
              </div>
            </div>

            <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] p-4 flex items-start gap-3">
              <CalendarDays className="h-4 w-4 text-sky-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-300">Jadwal & Status (WIB)</div>
                <div className="mt-1 text-sm font-bold text-white">
                  {match.fullDateWib} · {match.kickoffWib}
                </div>
                <div className="text-xs font-mono-num text-sky-400 mt-0.5">
                  Status: {match.status === 'LIVE' ? `LIVE ${match.minuteOrLabel}` : match.minuteOrLabel}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] p-4 flex items-start gap-3">
              <MapPin className="h-4 w-4 text-sky-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-300">Stadion</div>
                <div className="mt-1 text-sm font-bold text-white">{match.venue}</div>
                <div className="text-xs text-slate-300 mt-0.5">{match.venueCity}</div>
              </div>
            </div>

            <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] p-4 flex items-start gap-3">
              <Users className="h-4 w-4 text-amber-300 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-300">Penonton & Wasit</div>
                <div className="mt-1 text-sm font-bold text-white">
                  {match.attendance ? `${match.attendance} penonton` : 'Belum dilaporkan'}
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {match.referee ? `Wasit: ${match.referee}` : 'Wasit menunggu konfirmasi'}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] p-4 flex items-start gap-3">
              <Shield className="h-4 w-4 text-sky-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-300">Formasi & Rekor</div>
                <div className="mt-1 text-sm font-bold text-white font-mono-num">
                  {match.homeAbbr}: {match.predictedLineupHome || '-'} · {match.awayAbbr}:{' '}
                  {match.predictedLineupAway || '-'}
                </div>
                <div className="text-xs text-slate-300 mt-0.5 font-mono-num">
                  Rekor: {match.homeRecord || '-'} vs {match.awayRecord || '-'}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] p-4 flex items-start gap-3">
              <Tv className="h-4 w-4 text-sky-300 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-300">Siaran & Bursa</div>
                <div className="mt-1 text-sm font-bold text-white">
                  {match.broadcast || 'Siaran Regional / Streaming'}
                </div>
                <div className="text-xs font-mono-num text-amber-300 mt-0.5">
                  HDP {match.handicap || '0 : 0'} · O/U {match.overUnder || '2.5'}
                  {match.predictedScore ? ` · Skor ${match.predictedScore}` : ''}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUMMARY — Goals / Predicted Scorers & Fouls / Cards cleanly separated side-by-side per club */}
        {tab === 'summary' && (() => {
          const homeGoals = goalEvents.filter((e) => e.team === 'home');
          const awayGoals = goalEvents.filter((e) => e.team === 'away');
          const homeFouls = foulEvents.filter((e) => e.team === 'home');
          const awayFouls = foulEvents.filter((e) => e.team === 'away');

          return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Section 1: Gol & Prediksi Pencetak Gol — 2 Kolom per Klub */}
              <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] overflow-hidden flex flex-col">
                <div className="border-b border-[#1A293F] px-5 py-3 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-sm font-bold text-white">
                    <Target className="h-4 w-4 text-sky-400" />
                    <span>
                      {isUpcoming ? 'Prediksi Pencetak Gol per Klub' : 'Pencetak Gol per Klub'}
                    </span>
                  </div>
                  {match.halfTimeScore ? (
                    <span className="font-mono-num text-xs text-slate-300">
                      HT {match.halfTimeScore}
                    </span>
                  ) : !isUpcoming ? (
                    <span className="font-mono-num text-xs font-bold text-sky-400">
                      {homeGoals.length} - {awayGoals.length}
                    </span>
                  ) : null}
                </div>

                <div className="p-5 flex-1">
                  {!isUpcoming && goalEvents.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Home Club Goals */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-sky-500/35">
                          <div className="flex items-center gap-2 min-w-0">
                            <ClubLogo src={match.homeLogo} alt={match.homeTeam} abbr={match.homeAbbr} />
                            <span className="text-xs font-bold text-white truncate">{match.homeTeam}</span>
                          </div>
                          <span className="font-mono-num text-xs font-bold text-sky-400 shrink-0">
                            {homeGoals.length} Gol
                          </span>
                        </div>
                        {homeGoals.length > 0 ? (
                          <div className="space-y-2">
                            {homeGoals.map((ev, i) => (
                              <div
                                key={i}
                                className="flex items-center justify-between gap-2 rounded-lg border border-sky-500/35 bg-sky-500/[0.07] px-3 py-2.5 text-xs"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="font-mono-num font-bold text-sky-400 shrink-0">
                                    {ev.minute}
                                  </span>
                                  <span className="font-semibold text-white truncate">{ev.player}</span>
                                </div>
                                <span className="text-[11px] font-medium text-cyan-300 shrink-0">
                                  {ev.type}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="rounded-lg border border-[#1A293F] bg-[#080E18] px-3 py-3 text-xs text-slate-300 text-center">
                            Tidak mencetak gol
                          </div>
                        )}
                      </div>

                      {/* Away Club Goals */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-sky-500/30">
                          <div className="flex items-center gap-2 min-w-0">
                            <ClubLogo src={match.awayLogo} alt={match.awayTeam} abbr={match.awayAbbr} />
                            <span className="text-xs font-bold text-white truncate">{match.awayTeam}</span>
                          </div>
                          <span className="font-mono-num text-xs font-bold text-sky-400 shrink-0">
                            {awayGoals.length} Gol
                          </span>
                        </div>
                        {awayGoals.length > 0 ? (
                          <div className="space-y-2">
                            {awayGoals.map((ev, i) => (
                              <div
                                key={i}
                                className="flex items-center justify-between gap-2 rounded-lg border border-sky-500/30 bg-sky-500/[0.07] px-3 py-2.5 text-xs"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="font-mono-num font-bold text-sky-400 shrink-0">
                                    {ev.minute}
                                  </span>
                                  <span className="font-semibold text-white truncate">{ev.player}</span>
                                </div>
                                <span className="text-[11px] font-medium text-sky-300 shrink-0">
                                  {ev.type}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="rounded-lg border border-[#1A293F] bg-[#080E18] px-3 py-3 text-xs text-slate-300 text-center">
                            Tidak mencetak gol
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-white pb-1.5 border-b border-sky-500/35">
                          <ClubLogo src={match.homeLogo} alt={match.homeTeam} abbr={match.homeAbbr} />
                          <span className="truncate">{match.homeTeam}</span>
                        </div>
                        {match.predictedScorersHome.map((sc) => (
                          <div
                            key={sc.name}
                            className="rounded-lg border border-[#2B436B] bg-[#080E18] p-3 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-white">
                                #{sc.number} {sc.name}
                              </div>
                              <div className="text-[10px] text-slate-300 truncate mt-0.5">
                                {sc.position} · {sc.seasonStat}
                              </div>
                            </div>
                            <span className="font-mono-num text-xs font-bold text-sky-400 shrink-0">
                              {sc.chancePct}%
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-white pb-1.5 border-b border-sky-500/30">
                          <ClubLogo src={match.awayLogo} alt={match.awayTeam} abbr={match.awayAbbr} />
                          <span className="truncate">{match.awayTeam}</span>
                        </div>
                        {match.predictedScorersAway.map((sc) => (
                          <div
                            key={sc.name}
                            className="rounded-lg border border-[#2B436B] bg-[#080E18] p-3 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-white">
                                #{sc.number} {sc.name}
                              </div>
                              <div className="text-[10px] text-slate-300 truncate mt-0.5">
                                {sc.position} · {sc.seasonStat}
                              </div>
                            </div>
                            <span className="font-mono-num text-xs font-bold text-sky-400 shrink-0">
                              {sc.chancePct}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Section 2: Pelanggaran & Kartu — 2 Kolom per Klub */}
              <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] overflow-hidden flex flex-col">
                <div className="border-b border-[#1A293F] px-5 py-3 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-sm font-bold text-white">
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                    <span>Pelanggaran & Kartu per Klub</span>
                  </div>
                  {!isUpcoming && (
                    <span className="font-mono-num text-xs text-slate-300">
                      {foulEvents.length} kartu tercatat
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  {foulEvents.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Home Club Fouls/Cards */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-sky-500/35">
                          <div className="flex items-center gap-2 min-w-0">
                            <ClubLogo src={match.homeLogo} alt={match.homeTeam} abbr={match.homeAbbr} />
                            <span className="text-xs font-bold text-white truncate">{match.homeTeam}</span>
                          </div>
                          <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">
                            {homeFouls.length} Kartu
                          </span>
                        </div>
                        {homeFouls.length > 0 ? (
                          <div className="space-y-2">
                            {homeFouls.map((ev, i) => {
                              const isRed = ev.type === 'Kartu Merah';
                              return (
                                <div
                                  key={i}
                                  className="flex items-center gap-2.5 rounded-lg border border-[#2B436B] bg-[#080E18] px-3 py-2.5 text-xs"
                                >
                                  <span className="font-mono-num font-bold text-slate-300 w-9 shrink-0">
                                    {ev.minute}
                                  </span>
                                  <span
                                    className={`h-3.5 w-2.5 rounded-[2px] shrink-0 ${
                                      isRed ? 'bg-rose-500' : 'bg-amber-400'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span className="font-semibold text-white truncate">
                                    {ev.player}
                                  </span>
                                  <span
                                    className={`ml-auto text-[10px] font-semibold shrink-0 ${
                                      isRed ? 'text-rose-400' : 'text-amber-300'
                                    }`}
                                  >
                                    {isRed ? 'Merah' : 'Kuning'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="rounded-lg border border-[#1A293F] bg-[#080E18] px-3 py-3 text-xs text-slate-300 text-center">
                            Bersih tanpa kartu
                          </div>
                        )}
                      </div>

                      {/* Away Club Fouls/Cards */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-sky-500/30">
                          <div className="flex items-center gap-2 min-w-0">
                            <ClubLogo src={match.awayLogo} alt={match.awayTeam} abbr={match.awayAbbr} />
                            <span className="text-xs font-bold text-white truncate">{match.awayTeam}</span>
                          </div>
                          <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">
                            {awayFouls.length} Kartu
                          </span>
                        </div>
                        {awayFouls.length > 0 ? (
                          <div className="space-y-2">
                            {awayFouls.map((ev, i) => {
                              const isRed = ev.type === 'Kartu Merah';
                              return (
                                <div
                                  key={i}
                                  className="flex items-center gap-2.5 rounded-lg border border-[#2B436B] bg-[#080E18] px-3 py-2.5 text-xs"
                                >
                                  <span className="font-mono-num font-bold text-slate-300 w-9 shrink-0">
                                    {ev.minute}
                                  </span>
                                  <span
                                    className={`h-3.5 w-2.5 rounded-[2px] shrink-0 ${
                                      isRed ? 'bg-rose-500' : 'bg-amber-400'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span className="font-semibold text-white truncate">
                                    {ev.player}
                                  </span>
                                  <span
                                    className={`ml-auto text-[10px] font-semibold shrink-0 ${
                                      isRed ? 'text-rose-400' : 'text-amber-300'
                                    }`}
                                  >
                                    {isRed ? 'Merah' : 'Kuning'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="rounded-lg border border-[#1A293F] bg-[#080E18] px-3 py-3 text-xs text-slate-300 text-center">
                            Bersih tanpa kartu
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-[#2B436B] bg-[#080E18] p-4 space-y-2 text-xs">
                      <div className="font-semibold text-white">
                        {isUpcoming
                          ? 'Catatan Pelanggaran Pra-Laga'
                          : 'Ringkasan Disiplin Pertandingan'}
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        {isUpcoming
                          ? 'Belum ada catatan pelanggaran maupun kartu karena pertandingan belum dimulai. Daftar kartu per klub akan tampil otomatis saat laga berlangsung.'
                          : 'Pertandingan berlangsung bersih tanpa catatan kartu kuning atau merah.'}
                      </p>
                    </div>
                  )}

                  {!isUpcoming && (
                    <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#1A293F] text-center">
                      <div className="rounded-lg bg-[#080E18] p-2.5 border border-[#1A293F]">
                        <div className="text-[10px] text-slate-300">Pelanggaran</div>
                        <div className="font-mono-num text-sm font-bold text-white mt-0.5">
                          {match.stats.foulsHome ?? 0} - {match.stats.foulsAway ?? 0}
                        </div>
                        <div className="text-[10px] text-slate-300 font-mono-num mt-0.5">
                          {match.homeAbbr} vs {match.awayAbbr}
                        </div>
                      </div>
                      <div className="rounded-lg bg-[#080E18] p-2.5 border border-[#1A293F]">
                        <div className="text-[10px] text-amber-300">Kartu Kuning</div>
                        <div className="font-mono-num text-sm font-bold text-amber-300 mt-0.5">
                          {match.stats.yellowCardsHome ?? 0} - {match.stats.yellowCardsAway ?? 0}
                        </div>
                        <div className="text-[10px] text-slate-300 font-mono-num mt-0.5">
                          {match.homeAbbr} vs {match.awayAbbr}
                        </div>
                      </div>
                      <div className="rounded-lg bg-[#080E18] p-2.5 border border-[#1A293F]">
                        <div className="text-[10px] text-rose-400">Kartu Merah</div>
                        <div className="font-mono-num text-sm font-bold text-rose-400 mt-0.5">
                          {match.stats.redCardsHome ?? 0} - {match.stats.redCardsAway ?? 0}
                        </div>
                        <div className="text-[10px] text-slate-300 font-mono-num mt-0.5">
                          {match.homeAbbr} vs {match.awayAbbr}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* STATS */}
        {tab === 'stats' && (
          <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] p-5 sm:p-6 max-w-3xl mx-auto space-y-5">
            <div className="flex items-center justify-between border-b border-[#1A293F] pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <ClubLogo src={match.homeLogo} alt={match.homeTeam} abbr={match.homeAbbr} />
                <span>{match.homeTeam}</span>
              </div>
              <span className="text-xs text-slate-300">Statistik Laga</span>
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <span>{match.awayTeam}</span>
                <ClubLogo src={match.awayLogo} alt={match.awayTeam} abbr={match.awayAbbr} />
              </div>
            </div>

            {isUpcoming ? (
              <div className="py-8 text-center text-sm text-slate-300">
                Statistik lengkap (penguasaan bola, tembakan, pelanggaran, sudut, offside) akan tersedia otomatis saat pertandingan dimulai.
              </div>
            ) : (
              <div className="space-y-4">
                <StatBar
                  label="Penguasaan Bola"
                  homeVal={Math.round(match.stats.possessionHome ?? 50)}
                  awayVal={Math.round(100 - (match.stats.possessionHome ?? 50))}
                  suffix="%"
                />
                <StatBar
                  label="Total Tembakan"
                  homeVal={match.stats.shotsHome ?? 0}
                  awayVal={match.stats.shotsAway ?? 0}
                />
                <StatBar
                  label="Tembakan Tepat Sasaran"
                  homeVal={match.stats.shotsOnTargetHome ?? 0}
                  awayVal={match.stats.shotsOnTargetAway ?? 0}
                />
                <StatBar
                  label="Pelanggaran"
                  homeVal={match.stats.foulsHome ?? 0}
                  awayVal={match.stats.foulsAway ?? 0}
                />
                <StatBar
                  label="Tendangan Sudut"
                  homeVal={match.stats.cornersHome ?? 0}
                  awayVal={match.stats.cornersAway ?? 0}
                />
                <StatBar
                  label="Offside"
                  homeVal={match.stats.offsidesHome ?? 0}
                  awayVal={match.stats.offsidesAway ?? 0}
                />
                <StatBar
                  label="Kartu Kuning"
                  homeVal={match.stats.yellowCardsHome ?? 0}
                  awayVal={match.stats.yellowCardsAway ?? 0}
                />
                <StatBar
                  label="Kartu Merah"
                  homeVal={match.stats.redCardsHome ?? 0}
                  awayVal={match.stats.redCardsAway ?? 0}
                />
              </div>
            )}
          </div>
        )}

        {/* LINE-UPS */}
        {tab === 'lineups' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span>
                {isFinished
                  ? 'Daftar Pemain yang Sudah Selesai Bertanding & MVP'
                  : 'Daftar Pemain yang Akan Bertanding & Formasi'}
              </span>
              <span className="font-mono-num text-sky-400">
                {match.homeAbbr} ({match.predictedLineupHome || '-'}) vs {match.awayAbbr} (
                {match.predictedLineupAway || '-'})
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 pb-2 border-b border-[#1A293F] text-sm font-bold text-white">
                  <ClubLogo src={match.homeLogo} alt={match.homeTeam} abbr={match.homeAbbr} />
                  <span>{match.homeTeam}</span>
                </div>
                {homePlayers.length > 0 ? (
                  homePlayers.map((p, i) => (
                    <LineupPlayerRow
                      key={`${p.name}-${i}`}
                      player={p}
                      teamName={match.homeTeam}
                      isFinished={isFinished}
                    />
                  ))
                ) : (
                  <div className="text-xs text-slate-300 py-4">Susunan pemain belum dirilis.</div>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center gap-2 pb-2 border-b border-[#1A293F] text-sm font-bold text-white">
                  <ClubLogo src={match.awayLogo} alt={match.awayTeam} abbr={match.awayAbbr} />
                  <span>{match.awayTeam}</span>
                </div>
                {awayPlayers.length > 0 ? (
                  awayPlayers.map((p, i) => (
                    <LineupPlayerRow
                      key={`${p.name}-${i}`}
                      player={p}
                      teamName={match.awayTeam}
                      isFinished={isFinished}
                    />
                  ))
                ) : (
                  <div className="text-xs text-slate-300 py-4">Susunan pemain belum dirilis.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TABLE */}
        {tab === 'table' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-white">
                Cuplikan Klasemen {match.league}
              </div>
              <button
                type="button"
                onClick={() => onOpenStandings(match.league)}
                className="text-xs font-semibold text-sky-400 hover:text-cyan-300"
              >
                Buka klasemen penuh
              </button>
            </div>
            {miniTableRows.length > 0 ? (
              <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] overflow-x-auto">
                <table className="w-full min-w-[540px] text-xs">
                  <thead>
                    <tr className="border-b border-[#1A293F] text-slate-300">
                      <th className="py-2.5 pl-4 pr-2 text-left font-medium w-10">#</th>
                      <th className="py-2.5 px-2 text-left font-medium">Klub</th>
                      <th className="py-2.5 px-2 text-right font-medium w-12">Main</th>
                      <th className="py-2.5 px-2 text-right font-medium w-12">M</th>
                      <th className="py-2.5 px-2 text-right font-medium w-12">S</th>
                      <th className="py-2.5 px-2 text-right font-medium w-12">K</th>
                      <th className="py-2.5 px-2 text-right font-medium w-12">SG</th>
                      <th className="py-2.5 pl-2 pr-4 text-right font-medium w-14">Poin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#162235]">
                    {miniTableRows.map((row) => {
                      const isParticipant =
                        row.club.toLowerCase() === match.homeTeam.toLowerCase() ||
                        row.club.toLowerCase() === match.awayTeam.toLowerCase();
                      return (
                        <tr
                          key={row.club}
                          className={
                            isParticipant ? 'bg-sky-500/[0.09]' : 'hover:bg-[#111C2D]'
                          }
                        >
                          <td className="py-2.5 pl-4 pr-2 font-mono-num text-slate-300">
                            {row.pos}
                          </td>
                          <td
                            className={`py-2.5 px-2 font-semibold ${
                              isParticipant ? 'text-cyan-300' : 'text-white'
                            }`}
                          >
                            {row.club}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono-num text-slate-300">
                            {row.played}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono-num text-slate-300">
                            {row.won}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono-num text-slate-300">
                            {row.drawn}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono-num text-slate-300">
                            {row.lost}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono-num text-slate-300">
                            {row.gd > 0 ? `+${row.gd}` : row.gd}
                          </td>
                          <td className="py-2.5 pl-2 pr-4 text-right font-mono-num font-bold text-white">
                            {row.points}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-xs text-slate-300 py-4">
                Data klasemen untuk liga ini sedang disiapkan.
              </div>
            )}
          </div>
        )}

        {/* H2H */}
        {tab === 'h2h' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ClubLogo src={match.homeLogo} alt={match.homeTeam} abbr={match.homeAbbr} />
                  <div>
                    <div className="text-sm font-bold text-white">{match.homeTeam}</div>
                    <div className="text-[11px] font-mono-num text-slate-300">
                      Rekor: {match.homeRecord || '-'}
                    </div>
                  </div>
                </div>
                <FormStrip form={match.homeForm} />
              </div>
              <div className="text-xs text-slate-300 border-t border-[#1A293F] pt-3">
                Bentuk permainan kandang 5 laga terakhir menunjukkan stabilitas tim sebelum bertemu {match.awayTeam}.
              </div>
            </div>

            <div className="rounded-xl border border-[#2B436B] bg-[#0C1422] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ClubLogo src={match.awayLogo} alt={match.awayTeam} abbr={match.awayAbbr} />
                  <div>
                    <div className="text-sm font-bold text-white">{match.awayTeam}</div>
                    <div className="text-[11px] font-mono-num text-slate-300">
                      Rekor: {match.awayRecord || '-'}
                    </div>
                  </div>
                </div>
                <FormStrip form={match.awayForm} />
              </div>
              <div className="text-xs text-slate-300 border-t border-[#1A293F] pt-3">
                Bursa memproyeksikan HDP {match.handicap || '0 : 0'} dan O/U {match.overUnder || '2.5'} dengan prediksi skor {match.predictedScore || '-'}.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LiveSkorView({
  clock,
  sports,
  loading,
  error,
  onRetry,
  onOpenStandings,
}: LiveSkorViewProps) {
  const [statusFilter, setStatusFilter] = useState<'SEMUA' | 'LIVE' | 'AKAN_DATANG' | 'SELESAI'>('SEMUA');
  const [leagueFilter, setLeagueFilter] = useState<string>('SEMUA');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(() => loadFavorites());

  const toggleFav = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveFavorites(next);
      return next;
    });
  };

  const allMatches = sports?.matches ?? [];

  const counts = useMemo(
    () => ({
      all: allMatches.length,
      live: allMatches.filter((m) => m.status === 'LIVE').length,
      pre: allMatches.filter((m) => m.status === 'AKAN_DATANG').length,
      post: allMatches.filter((m) => m.status === 'SELESAI').length,
    }),
    [allMatches],
  );

  const leagueStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of allMatches) {
      map.set(m.league, (map.get(m.league) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([league, count]) => ({ league, count }));
  }, [allMatches]);

  const groupedByLeague = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = allMatches.filter((m) => {
      if (statusFilter !== 'SEMUA' && m.status !== statusFilter) return false;
      if (leagueFilter !== 'SEMUA' && m.league !== leagueFilter) return false;
      if (
        q &&
        !m.homeTeam.toLowerCase().includes(q) &&
        !m.awayTeam.toLowerCase().includes(q) &&
        !m.league.toLowerCase().includes(q) &&
        !m.venue.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const groups = new Map<string, { league: string; country: string; matches: MatchScoreItem[] }>();
    for (const m of filtered) {
      const cur = groups.get(m.league);
      if (cur) {
        cur.matches.push(m);
      } else {
        groups.set(m.league, { league: m.league, country: m.country, matches: [m] });
      }
    }
    return Array.from(groups.values());
  }, [allMatches, statusFilter, leagueFilter, searchQuery]);

  const standingsMap = useMemo(() => {
    const map = new Map<string, LeagueStandings>();
    for (const s of sports?.standings ?? []) {
      map.set(s.league, s);
    }
    return map;
  }, [sports]);

  return (
    <div className="animate-view-enter space-y-6">
      {/* Dedicated Animated Luxury Banner */}
      <MenuBanner
        imageUrl={LIVE_BANNER_URL}
        imageAlt="Arena stadion sepak bola malam hari dengan sorot lampu biru dan zamrud"
        variant="sapphire"
        eyebrow={`${clock.fullDateLabel} · ${clock.timeString} WIB`}
        title="Live Skor MOLEKTOTO"
        subtitle="Klik setiap baris pertandingan untuk membuka panel lengkap Info, Summary pencetak gol & pelanggaran, Stats, Line-ups pemain, Table, dan H2H."
      />

      {/* Row 1 Toolbar: Status tabs + Search + League dropdown (matching screenshot) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-[#2B436B] bg-[#0F1D38] self-start">
          {[
            { id: 'SEMUA' as const, label: `Semua (${counts.all})` },
            { id: 'LIVE' as const, label: `Sedang Live (${counts.live})` },
            { id: 'AKAN_DATANG' as const, label: `Akan Datang (${counts.pre})` },
            { id: 'SELESAI' as const, label: `Selesai (${counts.post})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                statusFilter === tab.id
                  ? 'bg-sky-500 text-[#04101F]'
                  : 'text-slate-300 hover:text-white hover:bg-[#131E30]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1 sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari klub atau liga..."
              className="w-full rounded-lg border border-[#2B436B] bg-[#0F1D38] pl-9 pr-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-300 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <select
            value={leagueFilter}
            onChange={(e) => setLeagueFilter(e.target.value)}
            aria-label="Filter liga"
            className="rounded-lg border border-[#2B436B] bg-[#0F1D38] px-3 py-2 text-xs sm:text-sm font-medium text-white focus:border-sky-500 focus:outline-none"
          >
            <option value="SEMUA">Semua Liga ({leagueStats.length} Liga)</option>
            {leagueStats.map((ls) => (
              <option key={ls.league} value={ls.league}>
                {ls.league} ({ls.count})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2 Toolbar: Quick League Filter Chips */}
      {leagueStats.length > 0 && (
        <div className="rounded-xl border border-[#2B436B] bg-[#0F1D38] p-2.5 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setLeagueFilter('SEMUA')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
              leagueFilter === 'SEMUA'
                ? 'bg-sky-500 text-[#04101F]'
                : 'border border-[#2B436B] bg-[#0F1828] text-slate-300 hover:border-slate-500 hover:text-white'
            }`}
          >
            Semua Liga
          </button>
          {leagueStats.map((ls) => (
            <button
              key={ls.league}
              type="button"
              onClick={() => setLeagueFilter(ls.league)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                leagueFilter === ls.league
                  ? 'bg-sky-500 text-[#04101F]'
                  : 'border border-[#2B436B] bg-[#0F1828] text-slate-200 hover:border-sky-500/60 hover:text-white'
              }`}
            >
              {ls.league}{' '}
              <span className={leagueFilter === ls.league ? 'opacity-80' : 'text-amber-300'}>
                ({ls.count})
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Main League-Grouped Accordions */}
      {loading ? (
        <DataLoadingSkeleton rows={8} />
      ) : error ? (
        <DataErrorState message={error} onRetry={onRetry} />
      ) : groupedByLeague.length === 0 ? (
        <div className="rounded-xl border border-[#2B436B] bg-[#0F1D38] p-10 text-center space-y-3">
          <div className="text-base font-semibold text-white">Tidak ada pertandingan yang cocok</div>
          <p className="text-sm text-slate-300">
            Ubah filter status, liga, atau kata kunci pencarian.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('SEMUA');
              setLeagueFilter('SEMUA');
              setSearchQuery('');
            }}
            className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-bold text-[#04101F] hover:bg-sky-400 transition-colors"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedByLeague.map((group, groupIdx) => (
            <section
              key={group.league}
              className="relative rounded-2xl border border-sky-400/45 bg-[#071329] overflow-hidden shadow-[0_0_26px_rgba(14,165,233,0.14)]"
            >
              {/* Bright Footballer & Stadium Action Backdrop per league card */}
              <img
                src={LIVE_PLAYER_ARTS[groupIdx % LIVE_PLAYER_ARTS.length]}
                alt=""
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right brightness-115 contrast-105 opacity-48"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#051024]/86 via-[#081734]/66 to-[#081734]/42"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040C1C]/82 via-transparent to-[#040C1C]/48"
              />

              {/* League Group Header with translucent sapphire banner strip */}
              <div className="relative z-10 overflow-hidden border-b border-sky-400/30 bg-[#081734]/72 backdrop-blur-xs px-5 py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 min-w-0 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                  <h2 className="text-sm sm:text-base font-bold text-white truncate">
                    {group.league}
                  </h2>
                  <span aria-hidden="true" className="text-sky-200/70">·</span>
                  <span className="text-xs text-sky-100 shrink-0">{group.country}</span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenStandings(group.league)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-sky-400/50 bg-sky-500/20 px-2.5 py-1 text-xs font-semibold text-cyan-200 hover:bg-sky-500/30 transition-colors"
                  >
                    <Table2 className="h-3.5 w-3.5" />
                    Table
                  </button>
                  <span className="font-mono-num text-xs font-bold text-amber-300 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                    {group.matches.length} Laga
                  </span>
                </div>
              </div>

              {/* Compact Horizontal Match Rows */}
              <div className="relative z-10 divide-y divide-sky-300/20">
                {group.matches.map((match) => {
                  const isOpen = expandedId === match.id;
                  const isFav = favorites.has(match.id);
                  const isLive = match.status === 'LIVE';
                  const isFinished = match.status === 'SELESAI';

                  return (
                    <div key={match.id}>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setExpandedId(isOpen ? null : match.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setExpandedId(isOpen ? null : match.id);
                          }
                        }}
                        className={`cursor-pointer px-4 sm:px-5 py-3.5 transition-colors grid grid-cols-12 items-center gap-2 sm:gap-4 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] ${
                          isOpen ? 'bg-[#0D1E3E]/72' : 'hover:bg-sky-400/12'
                        }`}
                      >
                        {/* Date & Time / Status */}
                        <div className="col-span-3 sm:col-span-3 lg:col-span-2 flex items-center gap-2 text-xs font-mono-num whitespace-nowrap">
                          {isLive ? (
                            <span className="inline-flex items-center gap-1.5 font-bold text-rose-400">
                              <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                              LIVE {match.minuteOrLabel}
                            </span>
                          ) : isFinished ? (
                            <span className="text-slate-300">
                              {match.shortDateWib} · <strong className="text-sky-400">FT</strong>
                            </span>
                          ) : (
                            <span className="text-slate-300">
                              {match.shortDateWib} · {match.kickoffWib}
                            </span>
                          )}
                        </div>

                        {/* Center: Home [Logo]  [vs / score]  [Logo] Away */}
                        <div className="col-span-7 sm:col-span-6 lg:col-span-7 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 min-w-0">
                          <div className="flex items-center justify-end gap-2 min-w-0">
                            <span className="truncate text-xs sm:text-sm font-bold text-white text-right">
                              {match.homeTeam}
                            </span>
                            <ClubLogo
                              src={match.homeLogo}
                              alt={match.homeTeam}
                              abbr={match.homeAbbr}
                            />
                          </div>

                          <div
                            className={`min-w-[58px] sm:min-w-[68px] rounded-lg border px-2.5 py-1.5 text-center font-mono-num text-xs sm:text-sm font-bold ${
                              isLive
                                ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                                : isFinished
                                  ? 'border-sky-500/45 bg-sky-500/12 text-cyan-300'
                                  : 'border-[#2B3E5A] bg-[#111C2E] text-white'
                            }`}
                          >
                            {match.status === 'AKAN_DATANG'
                              ? 'vs'
                              : `${match.homeScore ?? 0} - ${match.awayScore ?? 0}`}
                          </div>

                          <div className="flex items-center justify-start gap-2 min-w-0">
                            <ClubLogo
                              src={match.awayLogo}
                              alt={match.awayTeam}
                              abbr={match.awayAbbr}
                            />
                            <span className="truncate text-xs sm:text-sm font-bold text-white text-left">
                              {match.awayTeam}
                            </span>
                          </div>
                        </div>

                        {/* Right: Stadium + Expand + Star */}
                        <div className="col-span-2 sm:col-span-3 lg:col-span-3 flex items-center justify-end gap-2 sm:gap-3">
                          <span className="hidden sm:inline truncate max-w-[160px] text-xs text-slate-300">
                            {match.venue}
                          </span>
                          <span className="text-slate-300 shrink-0">
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4 text-sky-400" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </span>
                          <button
                            type="button"
                            aria-label={isFav ? 'Hapus dari favorit' : 'Tandai favorit'}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFav(match.id);
                            }}
                            className="p-1 text-slate-300 hover:text-amber-300 transition-colors shrink-0"
                          >
                            <Star
                              className={`h-4 w-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`}
                            />
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <MatchAccordionDetail
                          match={match}
                          standings={standingsMap.get(match.league)}
                          onOpenStandings={onOpenStandings}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

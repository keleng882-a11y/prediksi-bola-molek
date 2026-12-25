import { useMemo, useState } from 'react';
import { ArrowRight, CalendarDays } from 'lucide-react';
import type { NavView, SportsDailyPayload, TogelDailyPayload } from '../types';
import type { WibClockInfo } from '../utils/wib';
import { FormStrip, DataLoadingSkeleton, DataErrorState } from './FormBadges';
import { FootballBannerFX } from './BannerEffects';
import PLAYER_STRIKER_URL from '../assets/images/card_player_striker_1798214669379.jpg';
import PLAYER_MIDFIELD_URL from '../assets/images/card_player_midfield_1798214669852.jpg';
import PLAYER_KEEPER_URL from '../assets/images/card_player_keeper_1798214669508.jpg';
import BG_FOOTBALL_URL from '../assets/images/bg_football_arena_1798214668143.jpg';
import BG_TOGEL_URL from '../assets/images/bg_togel_balls_1798214669004.jpg';

const HERO_BANNER_URL = '/assets/aistudio/image_9ee2484e.png';
const PREDICTION_CARD_ARTS = [
  PLAYER_STRIKER_URL,
  PLAYER_MIDFIELD_URL,
  PLAYER_KEEPER_URL,
];

interface BerandaViewProps {
  clock: WibClockInfo;
  sports: SportsDailyPayload | null;
  sportsLoading: boolean;
  sportsError: string | null;
  onRetrySports: () => void;
  togel: TogelDailyPayload | null;
  onNavigate: (view: NavView) => void;
}

interface UpcomingRowItem {
  id: string;
  dateLabel: string;
  kickoffWib: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  homeAbbr: string;
  awayAbbr: string;
  homeLogo?: string;
  awayLogo?: string;
  venue: string;
}

function ClubMiniLogo({ src, name, abbr }: { src?: string; name: string; abbr: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#355382] bg-[#182B4C] text-[10px] font-bold text-slate-300">
        {abbr.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-6 w-6 shrink-0 object-contain"
    />
  );
}

export default function BerandaView({
  clock,
  sports,
  sportsLoading,
  sportsError,
  onRetrySports,
  togel,
  onNavigate,
}: BerandaViewProps) {
  const topLeague = sports?.standings[0];

  const upcomingRows = useMemo<UpcomingRowItem[]>(() => {
    const liveUpcoming = (sports?.matches ?? []).filter((m) => m.status === 'AKAN_DATANG');
    if (liveUpcoming.length > 0) {
      return liveUpcoming.map((m) => ({
        id: m.id,
        dateLabel: m.shortDateWib || m.dateWib.slice(5).replace('-', '/'),
        kickoffWib: m.kickoffWib,
        league: m.league,
        homeTeam: m.homeTeam,
        awayTeam: m.awayTeam,
        homeAbbr: m.homeAbbr || m.homeTeam.slice(0, 3),
        awayAbbr: m.awayAbbr || m.awayTeam.slice(0, 3),
        homeLogo: m.homeLogo,
        awayLogo: m.awayLogo,
        venue: m.venue || 'Menunggu konfirmasi',
      }));
    }
    return (sports?.predictions ?? []).map((p) => ({
      id: p.id,
      dateLabel: p.dateWib.slice(5).split('-').reverse().join('/'),
      kickoffWib: p.kickoffWib,
      league: p.league,
      homeTeam: p.homeTeam,
      awayTeam: p.awayTeam,
      homeAbbr: p.homeTeam.slice(0, 3),
      awayAbbr: p.awayTeam.slice(0, 3),
      venue: p.country,
    }));
  }, [sports]);

  const shouldLoop = upcomingRows.length >= 4;
  const displayRows = shouldLoop ? [...upcomingRows, ...upcomingRows] : upcomingRows;
  const scrollAnimClass =
    upcomingRows.length > 10 ? 'marquee-vertical-down-slow' : 'marquee-vertical-down';

  return (
    <div className="animate-view-enter space-y-10">
      {/* Hero Banner — Custom Panoramic Double-Ball Stadium */}
      <section className="relative overflow-hidden rounded-2xl border border-sky-400/65 bg-[#06183A] banner-sheen banner-frame-glow">
        <div className="relative min-h-[290px] sm:aspect-[21/9] lg:aspect-[2135/736] w-full flex items-end">
          <img
            src={HERO_BANNER_URL}
            alt="Stadion sepak bola elektrik biru dan emas dengan dua bola menyala"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          {/* Balanced subtle scrim so banner stays vivid and text stays sharp */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#030C20]/76 via-[#030C20]/34 to-[#030C20]/30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#030B1D]/82 via-[#030B1D]/20 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-400 shadow-[0_0_16px_rgba(14,165,233,0.75)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.7)]"
          />
          <FootballBannerFX />
          <div className="relative z-10 w-full p-5 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-xl space-y-3 [text-shadow:0_2px_10px_rgba(0,0,0,0.95),0_0_20px_rgba(0,0,0,0.75)]">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-wide text-sky-100">
                <span>{clock.fullDateLabel}</span>
                <span aria-hidden="true" className="text-sky-200/80">·</span>
                <span className="font-mono-num text-cyan-200">{clock.timeString} WIB</span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-[2.7rem] font-extrabold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
                Prediksi Bola &amp; Live Skor MOLEKTOTO
              </h1>

              <p className="text-xs sm:text-sm lg:text-[0.98rem] font-medium text-white/95 leading-relaxed max-w-lg">
                Analisis pertandingan lintas liga Eropa dan Asia, laporan live skor lengkap dengan daftar pemain yang akan bertanding maupun sudah selesai, serta klasemen terbaru yang otomatis berganti mengikuti tanggal WIB.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('prediksi')}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-sky-400 to-blue-500 px-5 py-2.5 text-sm font-bold text-[#031024] shadow-[0_0_20px_rgba(14,165,233,0.45)] hover:brightness-110 transition-all whitespace-nowrap"
                >
                  Lihat Prediksi Bola
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('liveskor')}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-300/80 bg-[#0A1730]/55 px-5 py-2.5 text-sm font-bold text-amber-100 hover:bg-amber-400/30 hover:border-amber-200 transition-colors whitespace-nowrap backdrop-blur-xs"
                >
                  Buka Live Skor
                </button>
              </div>
            </div>

            {/* Transparent Floating Live Clock (WIB) — No box/card */}
            <div className="shrink-0 lg:text-right select-none">
              <div className="flex items-baseline lg:justify-end gap-2">
                <span className="font-mono-num text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.95)]">
                  {clock.timeString}
                </span>
                <span className="text-sm sm:text-base font-extrabold text-amber-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                  WIB
                </span>
              </div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-sky-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                {clock.fullDateLabel}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Predictions */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Sorotan Prediksi Hari Ini
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Pertandingan pilihan dengan probabilitas tertinggi untuk {clock.fullDateLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('prediksi')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 hover:text-cyan-300 transition-colors whitespace-nowrap"
          >
            Tabel lengkap prediksi
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {sportsLoading ? (
          <DataLoadingSkeleton rows={4} />
        ) : sportsError ? (
          <DataErrorState message={sportsError} onRetry={onRetrySports} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sports?.predictions.slice(0, 6).map((pred, idx) => (
              <div
                key={pred.id}
                onClick={() => onNavigate('prediksi')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onNavigate('prediksi');
                }}
                className="group relative overflow-hidden cursor-pointer rounded-xl border border-[#2A446F] bg-[#0B172E] p-5 transition-all hover:border-sky-400/70 hover:shadow-[0_0_24px_rgba(14,165,233,0.2)] flex flex-col justify-between gap-4"
              >
                <img
                  src={PREDICTION_CARD_ARTS[idx % PREDICTION_CARD_ARTS.length]}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right brightness-115 contrast-105 opacity-70 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-85"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#061124]/86 via-[#0A1A36]/58 to-[#0A1A36]/22"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061124]/80 via-transparent to-[#061124]/30"
                />

                <div className="relative z-10 space-y-3">
                  <div className="flex items-center justify-between text-xs text-sky-100/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                    <span className="truncate font-semibold text-sky-200">{pred.league}</span>
                    <span className="font-mono-num shrink-0">{pred.kickoffWib}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                      <div className="truncate text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                        {pred.homeTeam}
                      </div>
                      <div className="truncate text-base font-bold text-slate-100">
                        {pred.awayTeam}
                      </div>
                    </div>
                    <div className="shrink-0 text-right drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                      <div className="text-[11px] text-sky-100/85">Prediksi</div>
                      <div className="font-mono-num text-xl font-extrabold text-amber-300">
                        {pred.predictedScore}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-100/90 leading-relaxed line-clamp-2 drop-shadow-[0_1px_5px_rgba(0,0,0,0.9)]">
                    {pred.analysis}
                  </p>
                </div>

                <div className="relative z-10 border-t border-sky-300/25 pt-3 flex items-center justify-between gap-3 text-xs drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                  <span className="font-bold text-white truncate">
                    {pred.recommendedPick}
                  </span>
                  <span className="font-mono-num text-cyan-300 shrink-0 whitespace-nowrap font-semibold">
                    HDP {pred.handicap}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Auto-Scrolling Downward Upcoming Match Schedule */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-sky-400 shrink-0" />
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Jadwal Pertandingan Akan Datang
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-300">
              Daftar laga terdekat dalam waktu WIB · Berjalan otomatis ke bawah, arahkan kursor untuk berhenti
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('liveskor')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 hover:text-cyan-300 transition-colors whitespace-nowrap"
          >
            Semua jadwal live
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="relative rounded-xl border border-[#2A446F] bg-[#0B172E]/85 overflow-hidden shadow-lg shadow-black/25 backdrop-blur-xs">
          <img
            src={BG_FOOTBALL_URL}
            alt=""
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center brightness-115 opacity-46"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#08152C]/70 via-[#0B1C3A]/62 to-[#071226]/78"
          />

          {/* Column headers (desktop) */}
          <div className="relative z-10 hidden md:grid grid-cols-12 items-center gap-3 px-5 py-2.5 border-b border-sky-400/25 bg-[#09152B]/80 text-[11px] font-semibold text-slate-200 uppercase tracking-wider">
            <div className="col-span-2">Jadwal WIB</div>
            <div className="col-span-2">Liga</div>
            <div className="col-span-5 text-center">Pertandingan</div>
            <div className="col-span-2">Stadion</div>
            <div className="col-span-1 text-right">Status</div>
          </div>

          {sportsLoading ? (
            <div className="relative z-10 p-6">
              <DataLoadingSkeleton rows={5} />
            </div>
          ) : sportsError ? (
            <div className="relative z-10 p-6">
              <DataErrorState message={sportsError} onRetry={onRetrySports} />
            </div>
          ) : upcomingRows.length === 0 ? (
            <div className="relative z-10 p-10 text-center text-sm text-slate-200">
              Belum ada jadwal pertandingan akan datang saat ini.
            </div>
          ) : (
            <div className="relative z-10 h-[340px] overflow-hidden marquee-vertical-container">
              {/* Subtle top & bottom fade masks */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-10 h-8 bg-gradient-to-b from-[#0A172F]/90 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-8 bg-gradient-to-t from-[#081226]/92 to-transparent"
              />

              <div className={shouldLoop ? `flex flex-col ${scrollAnimClass}` : 'flex flex-col'}>
                {displayRows.map((match, idx) => (
                  <button
                    key={`${match.id}-${idx}`}
                    type="button"
                    onClick={() => onNavigate('liveskor')}
                    className="w-full text-left border-b border-sky-300/15 px-5 py-3.5 transition-colors hover:bg-sky-500/12 focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    {/* Desktop row */}
                    <div className="hidden md:grid grid-cols-12 items-center gap-3">
                      <div className="col-span-2 flex flex-col">
                        <span className="font-mono-num text-xs font-bold text-sky-400">
                          {match.kickoffWib}
                        </span>
                        <span className="font-mono-num text-[11px] text-slate-300">
                          {match.dateLabel}
                        </span>
                      </div>

                      <div className="col-span-2 min-w-0">
                        <span className="block truncate text-xs font-medium text-slate-300">
                          {match.league}
                        </span>
                      </div>

                      <div className="col-span-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 min-w-0">
                        <div className="flex items-center justify-end gap-2 min-w-0">
                          <span className="truncate text-sm font-semibold text-white">
                            {match.homeTeam}
                          </span>
                          <ClubMiniLogo
                            src={match.homeLogo}
                            name={match.homeTeam}
                            abbr={match.homeAbbr}
                          />
                        </div>
                        <span className="inline-flex h-6 min-w-[34px] items-center justify-center rounded border border-[#355382] bg-[#091224] px-1.5 font-mono-num text-[11px] font-bold text-slate-300">
                          VS
                        </span>
                        <div className="flex items-center justify-start gap-2 min-w-0">
                          <ClubMiniLogo
                            src={match.awayLogo}
                            name={match.awayTeam}
                            abbr={match.awayAbbr}
                          />
                          <span className="truncate text-sm font-semibold text-white">
                            {match.awayTeam}
                          </span>
                        </div>
                      </div>

                      <div className="col-span-2 min-w-0">
                        <span className="block truncate text-xs text-slate-300">
                          {match.venue}
                        </span>
                      </div>

                      <div className="col-span-1 text-right">
                        <span className="inline-flex items-center rounded bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-400 whitespace-nowrap">
                          Segera
                        </span>
                      </div>
                    </div>

                    {/* Mobile compact card row */}
                    <div className="md:hidden space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="truncate font-medium text-slate-300">{match.league}</span>
                        <span className="font-mono-num font-semibold text-sky-400 shrink-0">
                          {match.dateLabel} · {match.kickoffWib}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <ClubMiniLogo
                            src={match.homeLogo}
                            name={match.homeTeam}
                            abbr={match.homeAbbr}
                          />
                          <span className="truncate text-sm font-semibold text-white">
                            {match.homeTeam}
                          </span>
                        </div>
                        <span className="font-mono-num text-[11px] font-bold text-slate-300 px-1.5">
                          VS
                        </span>
                        <div className="flex items-center justify-end gap-2 min-w-0 flex-1">
                          <span className="truncate text-sm font-semibold text-white">
                            {match.awayTeam}
                          </span>
                          <ClubMiniLogo
                            src={match.awayLogo}
                            name={match.awayTeam}
                            abbr={match.awayAbbr}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Split Lower Row: Top League Standings Preview + Distinct Togel Portal Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Standings Preview with Stadium & Goalkeeper Backdrop */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-xl border border-[#2A446F] bg-[#0B172E]/88 flex flex-col">
          <img
            src={PLAYER_KEEPER_URL}
            alt=""
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center brightness-115 opacity-42"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#08152B]/72 via-[#0A1A34]/66 to-[#071124]/80"
          />
          <div className="relative z-10 px-6 py-4 border-b border-sky-400/25 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">
                {topLeague ? `Klasemen ${topLeague.league}` : 'Klasemen Liga Utama'}
              </h2>
              <p className="text-xs text-slate-200/85">
                {topLeague ? `Musim ${topLeague.season} · Posisi teratas` : 'Posisi teratas liga'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('klasemen')}
              className="text-xs font-semibold text-sky-400 hover:text-cyan-300 whitespace-nowrap"
            >
              Semua liga
            </button>
          </div>

          <div className="relative z-10 overflow-x-auto flex-1">
            {topLeague ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#263E66] text-xs text-slate-300">
                    <th className="py-3 pl-6 pr-2 text-left font-medium">#</th>
                    <th className="py-3 px-2 text-left font-medium">Klub</th>
                    <th className="py-3 px-2 text-right font-medium">M</th>
                    <th className="py-3 px-2 text-right font-medium">SG</th>
                    <th className="py-3 px-2 text-right font-medium">Poin</th>
                    <th className="py-3 pl-2 pr-6 text-right font-medium">5 Laga</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#203559]">
                  {topLeague.rows.slice(0, 6).map((row) => (
                    <tr key={row.club} className="hover:bg-[#182B4C] transition-colors">
                      <td className="py-3 pl-6 pr-2 font-mono-num text-slate-300">{row.pos}</td>
                      <td className="py-3 px-2 font-semibold text-white whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <ClubMiniLogo
                            src={row.logo}
                            name={row.club}
                            abbr={row.club.slice(0, 2)}
                          />
                          <span>{row.club}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-right font-mono-num text-slate-300">{row.played}</td>
                      <td className="py-3 px-2 text-right font-mono-num text-slate-300">
                        {row.gd > 0 ? `+${row.gd}` : row.gd}
                      </td>
                      <td className="py-3 px-2 text-right font-mono-num font-bold text-sky-400">
                        {row.points}
                      </td>
                      <td className="py-3 pl-2 pr-6 text-right">
                        <FormStrip form={row.form} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center text-sm text-slate-300">
                {sportsLoading ? 'Memuat klasemen terbaru...' : 'Pilih menu Klasemen untuk melihat tabel liga.'}
              </div>
            )}
          </div>
        </div>

        {/* Distinct Sapphire & Gold Togel Portal Card with Glowing Lottery Balls */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-xl border border-amber-400/55 bg-[#061533] flex flex-col justify-between shadow-[0_0_24px_rgba(14,165,233,0.18)]">
          <img
            src={BG_TOGEL_URL}
            alt="Bola undian angka togel berkilau biru dan emas"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040E26]/92 via-[#051433]/68 to-[#051433]/35" />

          <div className="relative z-10 p-6 sm:p-8 flex flex-col justify-between h-full gap-6">
            <div className="space-y-3">
              <div className="text-xs font-medium text-[#F59E0B]">
                Tampilan Eksklusif · 7 Pasaran Resmi
              </div>
              <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-white leading-snug">
                Ruang Prediksi Togel Harian
              </h2>
              <p className="text-sm text-sky-100/90 leading-relaxed">
                Jadwal lengkap dan angka main otomatis berganti setiap hari mengikuti waktu WIB untuk Sydney, Singapore, Malaysia, Macau, Hongkong, Toto Wuhan, dan HK Siang.
              </p>
            </div>

            {togel && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-b border-sky-400/35 py-4 text-xs">
                {togel.markets.slice(0, 6).map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-2">
                    <span className="text-slate-100 font-medium truncate">{m.name}</span>
                    <span className="font-mono-num text-[#F59E0B] shrink-0">
                      {m.angkaMain}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => onNavigate('togel')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-5 py-3 text-sm font-bold text-[#120B03] hover:bg-[#FBBF24] transition-colors"
            >
              Masuk Ruang Prediksi Togel
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

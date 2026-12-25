import { Fragment, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import type { SportsDailyPayload } from '../types';
import type { WibClockInfo } from '../utils/wib';
import { FormStrip, DataLoadingSkeleton, DataErrorState } from './FormBadges';
import MenuBanner from './MenuBanner';
import PREDIKSI_BANNER_URL from '../assets/images/banner_prediksi_bola_1798127342908.jpg';
import PLAYER_STRIKER_URL from '../assets/images/card_player_striker_1798214669379.jpg';
import PLAYER_MIDFIELD_URL from '../assets/images/card_player_midfield_1798214669852.jpg';
import PLAYER_KEEPER_URL from '../assets/images/card_player_keeper_1798214669508.jpg';

const PLAYER_ARTS = [PLAYER_STRIKER_URL, PLAYER_MIDFIELD_URL, PLAYER_KEEPER_URL];

interface PrediksiViewProps {
  clock: WibClockInfo;
  sports: SportsDailyPayload | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export default function PrediksiView({
  clock,
  sports,
  loading,
  error,
  onRetry,
}: PrediksiViewProps) {
  const [selectedLeague, setSelectedLeague] = useState<string>('SEMUA');
  const [selectedConf, setSelectedConf] = useState<string>('SEMUA');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const leagues = useMemo(() => {
    if (!sports) return [];
    return Array.from(new Set(sports.predictions.map((p) => p.league)));
  }, [sports]);

  const filtered = useMemo(() => {
    if (!sports) return [];
    const q = searchQuery.trim().toLowerCase();
    return sports.predictions.filter((p) => {
      if (selectedLeague !== 'SEMUA' && p.league !== selectedLeague) return false;
      if (selectedConf !== 'SEMUA' && p.confidence !== selectedConf) return false;
      if (
        q &&
        !p.homeTeam.toLowerCase().includes(q) &&
        !p.awayTeam.toLowerCase().includes(q) &&
        !p.league.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [sports, selectedLeague, selectedConf, searchQuery]);

  return (
    <div className="animate-view-enter space-y-6">
      {/* Dedicated Animated Luxury Banner */}
      <MenuBanner
        imageUrl={PREDIKSI_BANNER_URL}
        imageAlt="Stadion sepak bola futuristik malam hari dengan pencahayaan biru dan zamrud"
        variant="sapphire"
        eyebrow={clock.fullDateLabel}
        title="Prediksi Bola MOLEKTOTO"
        subtitle="Tabel lengkap jadwal pertandingan, handicap (HDP), Over/Under, prediksi skor akhir, dan rekomendasi pick berbasis performa terkini."
        rightSlot={
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari klub atau liga..."
              className="w-full rounded-lg border border-slate-500/40 bg-[#0B162B]/80 backdrop-blur-md pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-slate-300 focus:border-sky-400 focus:outline-none"
            />
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedLeague('SEMUA')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              selectedLeague === 'SEMUA'
                ? 'bg-sky-500 text-[#04101F]'
                : 'bg-[#12213D] text-slate-300 border border-[#2A446F] hover:border-slate-500 hover:text-white'
            }`}
          >
            Semua Liga
          </button>
          {leagues.map((lg) => (
            <button
              key={lg}
              type="button"
              onClick={() => setSelectedLeague(lg)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedLeague === lg
                  ? 'bg-sky-500 text-[#04101F]'
                  : 'bg-[#12213D] text-slate-300 border border-[#2A446F] hover:border-slate-500 hover:text-white'
              }`}
            >
              {lg}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#12213D] border border-[#2A446F] self-start">
          {(['SEMUA', 'Tinggi', 'Menengah', 'Ketat'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setSelectedConf(level)}
              className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                selectedConf === level
                  ? 'bg-[#263E66] text-white'
                  : 'text-slate-300 hover:text-slate-200'
              }`}
            >
              {level === 'SEMUA' ? 'Semua Level' : level}
            </button>
          ))}
        </div>
      </div>

      {/* Bright Highlight Prediction Cards with Footballers */}
      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filtered.slice(0, 3).map((pred, idx) => (
            <button
              key={`spot-${pred.id}`}
              type="button"
              onClick={() => setExpandedId(expandedId === pred.id ? null : pred.id)}
              className="group relative overflow-hidden rounded-2xl border border-sky-400/50 bg-[#071329] p-5 text-left shadow-[0_0_24px_rgba(14,165,233,0.16)] transition-all hover:border-amber-300/80 hover:shadow-[0_0_28px_rgba(245,158,11,0.22)] flex flex-col justify-between min-h-[168px]"
            >
              <img
                src={PLAYER_ARTS[idx % PLAYER_ARTS.length]}
                alt=""
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center brightness-120 contrast-105 opacity-92 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-100"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#040E21]/72 via-[#071631]/40 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040C1C]/72 via-transparent to-[#040C1C]/22"
              />

              <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-semibold text-cyan-200 drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
                <span className="truncate">{pred.league}</span>
                <span className="font-mono-num shrink-0 text-amber-300">{pred.kickoffWib}</span>
              </div>

              <div className="relative z-10 my-2.5 flex items-end justify-between gap-3 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                <div className="min-w-0 space-y-0.5">
                  <div className="truncate text-base font-extrabold text-white">{pred.homeTeam}</div>
                  <div className="truncate text-sm font-bold text-slate-100">{pred.awayTeam}</div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-[10px] font-medium text-sky-100/90">Skor</div>
                  <div className="font-mono-num text-2xl font-extrabold leading-none text-amber-300">
                    {pred.predictedScore}
                  </div>
                </div>
              </div>

              <div className="relative z-10 border-t border-sky-300/30 pt-2 flex items-center justify-between gap-2 text-xs drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
                <span className="truncate font-bold text-white">{pred.recommendedPick}</span>
                <span className="font-mono-num font-semibold text-cyan-300 shrink-0">HDP {pred.handicap}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Main Prediction Table */}
      {loading ? (
        <DataLoadingSkeleton rows={8} />
      ) : error ? (
        <DataErrorState message={error} onRetry={onRetry} />
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-[#2A446F] bg-[#12213D]/90 p-10 text-center space-y-3">
          <div className="text-base font-semibold text-white">Tidak ada pertandingan yang cocok</div>
          <p className="text-sm text-slate-300">
            Coba ubah filter liga, tingkat keyakinan, atau kata kunci pencarian klub.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedLeague('SEMUA');
              setSelectedConf('SEMUA');
              setSearchQuery('');
            }}
            className="rounded-lg border border-[#2A446F] bg-[#192C4E] px-4 py-2 text-xs font-semibold text-white hover:border-slate-400 transition-colors"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="relative rounded-xl border border-sky-400/50 bg-[#051024] overflow-hidden shadow-[0_0_32px_rgba(14,165,233,0.18)]">
          {/* Bright, properly proportioned footballer & stadium bands across full table height */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col">
            {(filtered.length <= 6
              ? PLAYER_ARTS.slice(0, 1)
              : filtered.length <= 14
                ? PLAYER_ARTS.slice(0, 2)
                : PLAYER_ARTS
            ).map((artUrl, bIdx) => (
              <div key={bIdx} className="relative flex-1 overflow-hidden">
                <img
                  src={artUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center brightness-120 contrast-105 opacity-88"
                />
                {bIdx > 0 && (
                  <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#040D20]/65 to-transparent" />
                )}
              </div>
            ))}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#040C1E]/58 via-[#05122B]/36 to-[#05122B]/26"
          />

          <div className="relative z-10 overflow-x-auto">
            <table className="w-full min-w-[920px] text-sm">
              <thead>
                <tr className="border-b border-sky-300/35 bg-[#051128]/72 text-xs text-sky-50 backdrop-blur-xs">
                  <th className="py-3.5 pl-5 pr-3 text-left font-medium w-28">Jam WIB</th>
                  <th className="py-3.5 px-3 text-left font-medium w-40">Liga</th>
                  <th className="py-3.5 px-3 text-left font-medium">Pertandingan & 5 Laga</th>
                  <th className="py-3.5 px-3 text-center font-medium w-24">HDP</th>
                  <th className="py-3.5 px-3 text-center font-medium w-20">O/U</th>
                  <th className="py-3.5 px-3 text-center font-medium w-24">Skor</th>
                  <th className="py-3.5 px-3 text-left font-medium w-48">Rekomendasi</th>
                  <th className="py-3.5 pl-3 pr-5 text-right font-medium w-28">Peluang</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/15">
                {filtered.map((pred, rowIdx) => {
                  const isOpen = expandedId === pred.id;
                  const topProb = Math.max(pred.winProbHome, pred.winProbDraw, pred.winProbAway);
                  const confColor =
                    pred.confidence === 'Tinggi'
                      ? 'text-cyan-200 font-bold'
                      : pred.confidence === 'Menengah'
                        ? 'text-amber-300 font-bold'
                        : 'text-white/90 font-semibold';

                  return (
                    <Fragment key={pred.id}>
                      <tr
                        onClick={() => setExpandedId(isOpen ? null : pred.id)}
                        className="cursor-pointer bg-[#040D20]/44 hover:bg-sky-500/24 transition-colors [text-shadow:0_1.5px_5px_rgba(0,0,0,0.98),0_0_14px_rgba(0,0,0,0.85)]"
                      >
                        <td className="py-4 pl-5 pr-3 align-middle">
                          <div className="font-mono-num text-[14px] font-bold text-white whitespace-nowrap">
                            {pred.kickoffWib}
                          </div>
                          <div className="font-mono-num text-[11px] font-medium text-sky-100/90 mt-0.5">{pred.dateWib}</div>
                        </td>
                        <td className="py-4 px-3 align-middle">
                          <div className="font-bold text-white truncate max-w-[155px]">
                            {pred.league}
                          </div>
                          <div className="text-[11px] font-medium text-cyan-100/90 mt-0.5">{pred.country}</div>
                        </td>
                        <td className="py-4 px-3 align-middle">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-bold text-[15px] text-white tracking-tight">{pred.homeTeam}</span>
                              <FormStrip form={pred.homeForm} />
                            </div>
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-bold text-[14px] text-slate-100 tracking-tight">{pred.awayTeam}</span>
                              <FormStrip form={pred.awayForm} />
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-3 text-center align-middle font-mono-num font-bold text-white whitespace-nowrap">
                          {pred.handicap}
                        </td>
                        <td className="py-4 px-3 text-center align-middle font-mono-num font-bold text-white whitespace-nowrap">
                          {pred.overUnder}
                        </td>
                        <td className="py-4 px-3 text-center align-middle">
                          <span className="font-mono-num text-lg font-extrabold text-amber-300 whitespace-nowrap">
                            {pred.predictedScore}
                          </span>
                        </td>
                        <td className="py-4 px-3 align-middle">
                          <div className="font-bold text-white leading-snug">{pred.recommendedPick}</div>
                          <div className={`text-[11px] mt-0.5 ${confColor}`}>
                            Keyakinan: {pred.confidence}
                          </div>
                        </td>
                        <td className="py-4 pl-3 pr-5 text-right align-middle">
                          <div className="inline-flex items-center gap-2 justify-end">
                            <span className="font-mono-num text-[15px] font-extrabold text-cyan-200">{topProb}%</span>
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4 text-cyan-200" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-white" />
                            )}
                          </div>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr>
                          <td colSpan={8} className="p-0">
                            <div className="relative overflow-hidden">
                              <img
                                src={PLAYER_ARTS[rowIdx % PLAYER_ARTS.length]}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center brightness-115 opacity-55"
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#051026]/88 via-[#071734]/70 to-[#071734]/58"
                              />
                              <div className="relative z-10 px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                <div className="space-y-1.5 max-w-2xl drop-shadow-[0_1px_5px_rgba(0,0,0,0.9)]">
                                  <div className="text-xs font-semibold text-cyan-300">
                                    Catatan Analisis Pertandingan
                                  </div>
                                  <p className="text-sm text-slate-100 leading-relaxed">
                                    {pred.analysis}
                                  </p>
                                </div>

                                <div className="w-full lg:w-80 shrink-0 space-y-2 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                                  <div className="flex items-center justify-between text-xs text-slate-100 font-mono-num">
                                    <span>{pred.homeTeam} {pred.winProbHome}%</span>
                                    <span>Seri {pred.winProbDraw}%</span>
                                    <span>{pred.awayTeam} {pred.winProbAway}%</span>
                                  </div>
                                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#263E66]/80">
                                    <div
                                      style={{ width: `${pred.winProbHome}%` }}
                                      className="bg-sky-500 h-full"
                                    />
                                    <div
                                      style={{ width: `${pred.winProbDraw}%` }}
                                      className="bg-amber-400 h-full"
                                    />
                                    <div
                                      style={{ width: `${pred.winProbAway}%` }}
                                      className="bg-sky-400 h-full"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}

import { Fragment, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import type { SportsDailyPayload } from '../types';
import type { WibClockInfo } from '../utils/wib';
import { FormStrip, DataLoadingSkeleton, DataErrorState } from './FormBadges';
import MenuBanner from './MenuBanner';
import PREDIKSI_BANNER_URL from '../assets/images/banner_prediksi_bola_1798127342908.jpg';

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

      {/* Main Prediction Table */}
      {loading ? (
        <DataLoadingSkeleton rows={8} />
      ) : error ? (
        <DataErrorState message={error} onRetry={onRetry} />
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-[#2A446F] bg-[#12213D] p-10 text-center space-y-3">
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
        <div className="rounded-xl border border-[#2A446F] bg-[#12213D] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-sm">
              <thead>
                <tr className="border-b border-[#2A446F] bg-[#0F1C36] text-xs text-slate-300">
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
              <tbody className="divide-y divide-[#233A60]">
                {filtered.map((pred) => {
                  const isOpen = expandedId === pred.id;
                  const topProb = Math.max(pred.winProbHome, pred.winProbDraw, pred.winProbAway);
                  const confColor =
                    pred.confidence === 'Tinggi'
                      ? 'text-sky-400'
                      : pred.confidence === 'Menengah'
                        ? 'text-amber-400'
                        : 'text-slate-300';

                  return (
                    <Fragment key={pred.id}>
                      <tr
                        onClick={() => setExpandedId(isOpen ? null : pred.id)}
                        className="cursor-pointer hover:bg-[#182B4C] transition-colors"
                      >
                        <td className="py-4 pl-5 pr-3 align-middle">
                          <div className="font-mono-num font-semibold text-white whitespace-nowrap">
                            {pred.kickoffWib}
                          </div>
                          <div className="text-[11px] text-slate-300 mt-0.5">{pred.dateWib}</div>
                        </td>
                        <td className="py-4 px-3 align-middle">
                          <div className="font-medium text-slate-200 truncate max-w-[150px]">
                            {pred.league}
                          </div>
                          <div className="text-[11px] text-slate-300 mt-0.5">{pred.country}</div>
                        </td>
                        <td className="py-4 px-3 align-middle">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-semibold text-white">{pred.homeTeam}</span>
                              <FormStrip form={pred.homeForm} />
                            </div>
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-semibold text-slate-200">{pred.awayTeam}</span>
                              <FormStrip form={pred.awayForm} />
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-3 text-center align-middle font-mono-num text-slate-200 whitespace-nowrap">
                          {pred.handicap}
                        </td>
                        <td className="py-4 px-3 text-center align-middle font-mono-num text-slate-200 whitespace-nowrap">
                          {pred.overUnder}
                        </td>
                        <td className="py-4 px-3 text-center align-middle">
                          <span className="font-mono-num text-base font-bold text-sky-400 whitespace-nowrap">
                            {pred.predictedScore}
                          </span>
                        </td>
                        <td className="py-4 px-3 align-middle">
                          <div className="font-semibold text-white">{pred.recommendedPick}</div>
                          <div className={`text-[11px] mt-0.5 ${confColor}`}>
                            Keyakinan: {pred.confidence}
                          </div>
                        </td>
                        <td className="py-4 pl-3 pr-5 text-right align-middle">
                          <div className="inline-flex items-center gap-2 justify-end">
                            <span className="font-mono-num font-bold text-white">{topProb}%</span>
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4 text-slate-300" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-slate-300" />
                            )}
                          </div>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr className="bg-[#0D131A]">
                          <td colSpan={8} className="px-6 py-4">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                              <div className="space-y-1.5 max-w-2xl">
                                <div className="text-xs font-semibold text-sky-400">
                                  Catatan Analisis Pertandingan
                                </div>
                                <p className="text-sm text-slate-300 leading-relaxed">
                                  {pred.analysis}
                                </p>
                              </div>

                              <div className="w-full lg:w-80 shrink-0 space-y-2">
                                <div className="flex items-center justify-between text-xs text-slate-300 font-mono-num">
                                  <span>{pred.homeTeam} {pred.winProbHome}%</span>
                                  <span>Seri {pred.winProbDraw}%</span>
                                  <span>{pred.awayTeam} {pred.winProbAway}%</span>
                                </div>
                                <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#263E66]">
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
                                    className="bg-sky-500 h-full"
                                  />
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

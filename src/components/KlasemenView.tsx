import { useEffect, useState } from 'react';
import type { SportsDailyPayload } from '../types';
import type { WibClockInfo } from '../utils/wib';
import { FormStrip, DataLoadingSkeleton, DataErrorState } from './FormBadges';
import MenuBanner from './MenuBanner';
import KLASEMEN_BANNER_URL from '../assets/images/banner_klasemen_1798127343468.jpg';

interface KlasemenViewProps {
  clock: WibClockInfo;
  sports: SportsDailyPayload | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  preferredLeague?: string | null;
  onClearPreferredLeague?: () => void;
}

function ClubLogo({ src, club }: { src?: string; club: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    const initials = club
      .replace(/[^a-zA-Z0-9 ]/g, '')
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    return (
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#355382] bg-[#182B4C] text-[10px] font-bold text-slate-200">
        {initials || 'FC'}
      </span>
    );
  }
  return (
    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/5 ring-1 ring-white/10 p-0.5">
      <img
        src={src}
        alt={club}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-6 w-6 object-contain"
      />
    </span>
  );
}

export default function KlasemenView({
  clock,
  sports,
  loading,
  error,
  onRetry,
  preferredLeague,
  onClearPreferredLeague,
}: KlasemenViewProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!preferredLeague || !sports) return;
    const idx = sports.standings.findIndex(
      (s) => s.league.toLowerCase() === preferredLeague.toLowerCase(),
    );
    if (idx !== -1) {
      setSelectedIndex(idx);
    }
    onClearPreferredLeague?.();
  }, [preferredLeague, sports, onClearPreferredLeague]);

  useEffect(() => {
    if (sports && selectedIndex >= sports.standings.length) {
      setSelectedIndex(0);
    }
  }, [sports, selectedIndex]);

  const activeLeague = sports?.standings[selectedIndex];

  const zoneLabel = (zone?: string) => {
    switch (zone) {
      case 'UCL':
        return { text: 'Liga Champions', color: 'text-sky-400' };
      case 'UEL':
        return { text: 'Liga Europa', color: 'text-sky-400' };
      case 'UECL':
        return { text: 'Conference League', color: 'text-amber-400' };
      case 'RELEGATION':
        return { text: 'Zona Degradasi', color: 'text-rose-400' };
      default:
        return null;
    }
  };

  return (
    <div className="animate-view-enter space-y-6">
      {/* Dedicated Animated Luxury Banner */}
      <MenuBanner
        imageUrl={KLASEMEN_BANNER_URL}
        imageAlt="Koridor juara stadion marmer gelap menuju lapangan hijau bercahaya"
        variant="emerald"
        eyebrow={clock.fullDateLabel}
        title="Klasemen Liga Sepak Bola"
        subtitle="Peringkat terbaru klub dari 8 liga top, lengkap dengan statistik menang-seri-kalah, produktivitas gol, selisih gol, dan tren 5 laga terakhir."
      />

      {/* League Tabs */}
      {sports && sports.standings.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {sports.standings.map((lg, idx) => (
            <button
              key={lg.league}
              type="button"
              onClick={() => {
                setSelectedIndex(idx);
                onClearPreferredLeague?.();
              }}
              className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedIndex === idx
                  ? 'bg-sky-500 text-[#04101F]'
                  : 'bg-[#12213D] text-slate-300 border border-[#2A446F] hover:border-slate-500 hover:text-white'
              }`}
            >
              {lg.league}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <DataLoadingSkeleton rows={10} />
      ) : error ? (
        <DataErrorState message={error} onRetry={onRetry} />
      ) : !activeLeague ? (
        <div className="rounded-xl border border-[#2A446F] bg-[#12213D] p-10 text-center text-sm text-slate-300">
          Data klasemen belum tersedia saat ini.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#2A446F] bg-[#12213D] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2A446F] bg-[#0F1C36] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-white">{activeLeague.league}</h2>
                <div className="text-xs text-slate-300">
                  {activeLeague.country} · Musim {activeLeague.season}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-sm">
                <thead>
                  <tr className="border-b border-[#2A446F] text-xs text-slate-300">
                    <th className="py-3 pl-6 pr-2 text-left font-medium w-14">Pos</th>
                    <th className="py-3 px-3 text-left font-medium">Klub</th>
                    <th className="py-3 px-2 text-right font-medium w-14">Main</th>
                    <th className="py-3 px-2 text-right font-medium w-12">M</th>
                    <th className="py-3 px-2 text-right font-medium w-12">S</th>
                    <th className="py-3 px-2 text-right font-medium w-12">K</th>
                    <th className="py-3 px-2 text-right font-medium w-14">GM</th>
                    <th className="py-3 px-2 text-right font-medium w-14">GK</th>
                    <th className="py-3 px-2 text-right font-medium w-14">SG</th>
                    <th className="py-3 px-3 text-right font-medium w-16">Poin</th>
                    <th className="py-3 pl-2 pr-6 text-right font-medium w-36">5 Laga</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#233A60]">
                  {activeLeague.rows.map((row) => {
                    const zone = zoneLabel(row.zone);
                    return (
                      <tr key={row.club} className="hover:bg-[#182B4C] transition-colors">
                        <td className="py-3.5 pl-6 pr-2 font-mono-num font-semibold text-slate-300">
                          {row.pos}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <ClubLogo src={row.logo} club={row.club} />
                              <span className="font-semibold text-white whitespace-nowrap">
                                {row.club}
                              </span>
                            </div>
                            {zone && (
                              <span className={`text-[11px] font-medium whitespace-nowrap ${zone.color}`}>
                                {zone.text}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono-num text-slate-300">
                          {row.played}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono-num text-slate-300">
                          {row.won}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono-num text-slate-300">
                          {row.drawn}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono-num text-slate-300">
                          {row.lost}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono-num text-slate-300">
                          {row.gf}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono-num text-slate-300">
                          {row.ga}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono-num text-slate-300">
                          {row.gd > 0 ? `+${row.gd}` : row.gd}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono-num font-bold text-sky-400">
                          {row.points}
                        </td>
                        <td className="py-3.5 pl-2 pr-6 text-right">
                          <FormStrip form={row.form} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300 px-1">
            <span><strong className="text-sky-400">UCL</strong> · Zona Liga Champions</span>
            <span><strong className="text-sky-400">UEL</strong> · Zona Liga Europa</span>
            <span><strong className="text-amber-400">UECL</strong> · Zona Conference League</span>
            <span><strong className="text-rose-400">Degradasi</strong> · Zona turun kasta</span>
            <span><strong>M/S/K</strong> · Menang / Seri / Kalah</span>
          </div>
        </div>
      )}
    </div>
  );
}

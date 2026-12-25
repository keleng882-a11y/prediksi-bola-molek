import { useState } from 'react';
import { Award, Check, Clock, Copy, ExternalLink, LogIn, ShieldCheck, Star, Target, UserPlus } from 'lucide-react';
import type { TogelDailyPayload, TogelMarket } from '../types';
import {
  formatCountdownToMinutes,
  getMinutesFromTimeStr,
  type WibClockInfo,
} from '../utils/wib';
import BG_TOGEL_URL from '../assets/images/bg_togel_balls_1798214669004.jpg';
import { TogelBannerFX } from './BannerEffects';

interface TogelViewProps {
  clock: WibClockInfo;
  togel: TogelDailyPayload | null;
  loading: boolean;
}

const PORTAL_URL = 'https://molektoto01a.com/';
const FAVICON_URL = 'https://recipeseasy.info/image/MOLEKTOTO/faviconmolek.png';

// Tabel Shio Resmi Tahun 2026 (Tahun Kuda) — seluruh angka 01 s.d. 00 lengkap
const SHIO_TABLE_2026: Array<{ urut: number; name: string; numbers: string[] }> = [
  { urut: 1, name: 'Kuda', numbers: ['01', '13', '25', '37', '49', '61', '73', '85', '97'] },
  { urut: 2, name: 'Ular', numbers: ['02', '14', '26', '38', '50', '62', '74', '86', '98'] },
  { urut: 3, name: 'Naga', numbers: ['03', '15', '27', '39', '51', '63', '75', '87', '99'] },
  { urut: 4, name: 'Kelinci', numbers: ['04', '16', '28', '40', '52', '64', '76', '88', '00'] },
  { urut: 5, name: 'Macan', numbers: ['05', '17', '29', '41', '53', '65', '77', '89'] },
  { urut: 6, name: 'Kerbau', numbers: ['06', '18', '30', '42', '54', '66', '78', '90'] },
  { urut: 7, name: 'Tikus', numbers: ['07', '19', '31', '43', '55', '67', '79', '91'] },
  { urut: 8, name: 'Babi', numbers: ['08', '20', '32', '44', '56', '68', '80', '92'] },
  { urut: 9, name: 'Anjing', numbers: ['09', '21', '33', '45', '57', '69', '81', '93'] },
  { urut: 10, name: 'Ayam', numbers: ['10', '22', '34', '46', '58', '70', '82', '94'] },
  { urut: 11, name: 'Monyet', numbers: ['11', '23', '35', '47', '59', '71', '83', '95'] },
  { urut: 12, name: 'Kambing', numbers: ['12', '24', '36', '48', '60', '72', '84', '96'] },
];

function getMarketCountdown(market: TogelMarket, clock: WibClockInfo): string {
  if (!market.isOpenToday) return 'Libur Hari Ini';
  if (market.isEveryThreeHours) {
    const nextHour = (clock.threeHourSlotIndex + 1) * 3;
    return formatCountdownToMinutes(nextHour * 60, clock.hour, clock.minute, clock.second);
  }
  const target =
    market.statusText === 'BUKA'
      ? getMinutesFromTimeStr(market.closeTimeWib)
      : getMinutesFromTimeStr(market.resultTimeWib);
  if (target === null) return '—';
  return formatCountdownToMinutes(target, clock.hour, clock.minute, clock.second);
}

function GoldBallRow({ digits }: { digits: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {digits.slice(0, 5).split('').map((d, idx) => (
        <span
          key={`${d}-${idx}`}
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-2 border-amber-300 bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 font-mono-num text-xl font-extrabold text-[#140B02] shadow-[0_0_14px_rgba(245,158,11,0.5)]"
        >
          {d}
        </span>
      ))}
    </div>
  );
}

export default function TogelView({ clock, togel, loading }: TogelViewProps) {
  const [selectedId, setSelectedId] = useState<string>('sydney');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [portalLogoFailed, setPortalLogoFailed] = useState(false);

  const activeMarket =
    togel?.markets.find((m) => m.id === selectedId) ?? togel?.markets[0] ?? null;

  const handleCopy = async (market: TogelMarket) => {
    const summary = [
      `PREDIKSI ${market.name} (${togel?.wibDateLabel ?? clock.fullDateLabel})`,
      `Periode: ${market.periodNumber} | Jam: ${market.closeTimeWib} - ${market.resultTimeWib}`,
      `BBFS 5 Digit: ${market.bbfs.slice(0, 5)}`,
      `Angka Main: ${market.angkaMain}`,
      `Colok Bebas: ${market.colokBebas} | Colok Macau: ${market.colokMacau}`,
      `Shio Kuat: ${market.shio} | Twin: ${market.twin}`,
      `Kepala: ${market.kepala} | Ekor: ${market.ekor}`,
      `4D Jitu: ${market.jitu4D.join(' - ')}`,
      `3D Jitu: ${market.jitu3D.join(' - ')}`,
      `2D Jitu: ${market.jitu2D.join(' - ')}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedId(market.id);
      setTimeout(() => setCopiedId((prev) => (prev === market.id ? null : prev)), 2200);
    } catch {
      // Clipboard blocked in restricted frame; fail silently
    }
  };

  const statusTone = (status: TogelMarket['statusText']) => {
    switch (status) {
      case 'BUKA':
        return 'text-[#FCD34D]';
      case 'TUTUP SEMENTARA':
        return 'text-amber-300';
      case 'RESULT SELESAI':
        return 'text-sky-400';
      case 'LIBUR':
        return 'text-rose-400';
    }
  };

  return (
    <div className="animate-view-enter space-y-8">
      {/* Luxury Obsidian & Champagne Gold Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-sky-400/65 bg-[#061533] banner-sheen banner-frame-glow">
        <img
          src={BG_TOGEL_URL}
          alt="Bola undian angka togel berkilau biru elektrik dan emas"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-95 brightness-110 contrast-105 banner-ken-burns"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-10 h-80 w-80 rounded-full bg-sky-400/35 blur-3xl banner-glow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-amber-400/25 blur-3xl banner-glow"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#040E26]/80 via-[#061B44]/48 to-[#061B44]/24" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-300/95 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-sky-300/95 to-amber-400/80 shadow-[0_0_18px_rgba(14,165,233,0.85)]"
        />

        <TogelBannerFX />

        <div className="relative z-10 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-3 [text-shadow:0_2px_10px_rgba(0,0,0,0.95),0_0_18px_rgba(0,0,0,0.75)]">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-wide text-amber-300">
              <span>{togel?.wibDateLabel ?? clock.fullDateLabel}</span>
              <span aria-hidden="true" className="text-cyan-300">·</span>
              <span className="font-mono-num text-white">{clock.timeString} WIB</span>
              <span aria-hidden="true" className="text-cyan-300">·</span>
              <span className="text-cyan-200">BBFS 5 Digit</span>
            </div>

            <h1 className="font-luxury text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-wide text-white leading-[1.15] [text-wrap:balance]">
              Prediksi Togel MOLEKTOTO
            </h1>

            <p className="text-sm sm:text-base font-medium text-white/95 leading-relaxed max-w-xl">
              Pilih pasaran satu per satu untuk melihat tabel prediksi BBFS 5 angka, Angka Main, Colok Bebas, 4D/3D/2D Jitu, serta tabel Shio lengkap 2026 yang diperbarui otomatis setiap tanggal WIB.
            </p>
          </div>
        </div>
      </section>

      {/* Luxury Gold Login & Daftar Access Menu */}
      <section className="relative overflow-hidden rounded-2xl border border-sky-400/55 bg-gradient-to-r from-[#071A40] via-[#092252] to-[#071A40] px-6 py-5 sm:px-8 sm:py-6 banner-sheen banner-frame-glow">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-300/85 to-transparent"
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <a
            href={PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 group min-w-0"
          >
            <div className="flex h-12 shrink-0 items-center justify-center rounded-xl border border-sky-400/50 bg-[#051026] px-3.5 py-1.5">
              {!portalLogoFailed ? (
                <img
                  src="/images/logoweb.png"
                  alt="MOLEKTOTO"
                  referrerPolicy="no-referrer"
                  onError={() => setPortalLogoFailed(true)}
                  className="h-8 w-auto max-w-[165px] object-contain"
                />
              ) : (
                <img
                  src={FAVICON_URL}
                  alt="MOLEKTOTO"
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 object-contain"
                />
              )}
            </div>
            <div className="min-w-0">
              <div className="font-luxury text-lg sm:text-xl font-bold text-[#FCD34D] group-hover:text-white transition-colors truncate">
                Akses Masuk Member Resmi
              </div>
              <div className="text-xs text-sky-200/80 mt-0.5 truncate">
                Login atau daftar langsung melalui halaman resmi yang terhubung
              </div>
            </div>
          </a>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#FCD34D] to-[#EA8A00] px-6 py-3 text-sm font-bold text-[#160D02] shadow-md hover:from-[#FDE68A] hover:to-[#F59E0B] transition-all whitespace-nowrap"
            >
              <LogIn className="h-4 w-4" />
              <span>Login</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-85" />
            </a>
            <a
              href={PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-300/70 bg-[#0B2659] px-6 py-3 text-sm font-bold text-cyan-200 hover:bg-[#11357A] hover:border-[#FCD34D] transition-colors whitespace-nowrap"
            >
              <UserPlus className="h-4 w-4" />
              <span>Daftar</span>
            </a>
          </div>
        </div>
      </section>

      {loading || !togel ? (
        <div className="rounded-xl border border-sky-400/45 bg-[#081A3D] p-10 text-center text-sm text-cyan-100/80">
          Menyusun prediksi harian 7 pasaran WIB...
        </div>
      ) : (
        <div className="space-y-8">
          {/* Electric 3x3 Poster Board (matching reference layout in MOLEKTOTO Blue + Gold) */}
          {(() => {
            const POSTER_ORDER = [
              'toto-wuhan',
              'hk-siang',
              'sydney',
              'singapore',
              'malaysia',
              'macau',
              'hongkong',
            ];
            const orderedMarkets = POSTER_ORDER.map((id) =>
              togel.markets.find((m) => m.id === id),
            ).filter((m): m is TogelMarket => Boolean(m));
            const fallbackMarkets = togel.markets.filter(
              (m) => !POSTER_ORDER.includes(m.id),
            );
            const posterMarkets = [...orderedMarkets, ...fallbackMarkets];
            const highlightMarket = activeMarket ?? posterMarkets[0];
            const cbSingle =
              (highlightMarket?.colokBebas || '').split(/[^0-9]+/).filter(Boolean)[0] ||
              highlightMarket?.bbfs?.[0] ||
              '7';
            const cbPairRaw = (highlightMarket?.colokMacau || '')
              .split(/[^0-9]+/)
              .filter(Boolean)[0];
            const cbPairDigits = cbPairRaw && cbPairRaw.length >= 2
              ? [cbPairRaw[0], cbPairRaw[1]]
              : [highlightMarket?.bbfs?.[0] || '4', highlightMarket?.bbfs?.[1] || '9'];
            const shioHighlights = Array.from(
              new Set(togel.markets.map((m) => m.shio).filter(Boolean)),
            ).slice(0, 4);

            return (
              <section className="relative overflow-hidden rounded-2xl border border-sky-400/60 bg-gradient-to-b from-[#06142E] via-[#050F24] to-[#07183B] p-4 sm:p-6 lg:p-7 banner-frame-glow">
                {/* Ambient electric background glows */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-sky-500/30 blur-3xl banner-glow"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-amber-500/20 blur-3xl banner-glow"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent"
                />

                {/* Poster Header */}
                <div className="relative z-10 mb-6 flex flex-col items-center text-center gap-2">
                  <div className="inline-flex items-center gap-2.5 rounded-full border border-sky-300/70 bg-gradient-to-r from-blue-900 via-sky-600 to-blue-900 px-5 py-1.5 text-xs sm:text-sm font-extrabold tracking-widest text-white shadow-[0_0_20px_rgba(14,165,233,0.5)]">
                    <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                    <span>PREDIKSI HARI INI</span>
                    <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                  </div>
                  <div className="text-xs font-medium text-cyan-200/90">
                    {togel.wibDateLabel} · Klik kotak pasaran untuk detail lengkap &amp; salin angka
                  </div>
                </div>

                {/* 3x3 Poster Grid */}
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-6">
                  {posterMarkets.map((m) => {
                    const isSelected = activeMarket?.id === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(m.id);
                          document
                            .getElementById('detail-pasaran-togel')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className={`group relative pt-4 text-left rounded-2xl border bg-[#061126]/92 p-3.5 transition-all duration-150 ${
                          isSelected
                            ? 'border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.38)]'
                            : 'border-sky-400/55 shadow-[0_0_16px_rgba(14,165,233,0.22)] hover:border-cyan-300 hover:shadow-[0_0_24px_rgba(34,211,238,0.35)]'
                        }`}
                      >
                        {/* Raised market title tab */}
                        <div
                          className={`absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border px-4 py-1 text-xs sm:text-[13px] font-extrabold tracking-wider uppercase shadow-md ${
                            isSelected
                              ? 'border-amber-200/80 bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 text-[#140B02]'
                              : 'border-cyan-200/70 bg-gradient-to-b from-sky-400 via-blue-600 to-blue-800 text-white'
                          }`}
                        >
                          {m.id === 'hongkong' ? 'HK MALAM' : m.name}
                        </div>

                        {/* BBFS 5-Digit Glossy Tiles */}
                        <div className="mt-2 flex flex-col items-center gap-2">
                          <span className="rounded-full border border-sky-300/60 bg-sky-500/20 px-3 py-0.5 text-[10px] font-extrabold tracking-[0.18em] text-cyan-200">
                            BBFS
                          </span>
                          <div className="flex items-center justify-center gap-2">
                            {m.bbfs
                              .slice(0, 5)
                              .split('')
                              .map((digit, i) => (
                                <span
                                  key={`${m.id}-d-${i}`}
                                  className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg border border-sky-300/80 bg-gradient-to-b from-white via-slate-100 to-slate-300 font-mono-num text-xl font-extrabold text-[#041024] shadow-[0_2px_10px_rgba(14,165,233,0.45)]"
                                >
                                  {digit}
                                </span>
                              ))}
                          </div>
                        </div>

                        {/* TOP 2D & TOP 3D Side-by-Side Sub-Panels */}
                        <div className="mt-3.5 grid grid-cols-2 gap-2">
                          <div className="rounded-xl border border-sky-500/35 bg-[#091834] p-2">
                            <div className="mb-1.5 text-center rounded bg-gradient-to-r from-blue-700 via-sky-500 to-blue-700 py-0.5 text-[10px] font-extrabold tracking-wider text-white">
                              TOP 2D
                            </div>
                            <div className="grid grid-cols-3 gap-x-1 gap-y-1 text-center font-mono-num text-xs font-bold text-white">
                              {m.jitu2D.slice(0, 6).map((num) => (
                                <span key={`${m.id}-2d-${num}`}>{num}</span>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-xl border border-sky-500/35 bg-[#091834] p-2">
                            <div className="mb-1.5 text-center rounded bg-gradient-to-r from-blue-700 via-sky-500 to-blue-700 py-0.5 text-[10px] font-extrabold tracking-wider text-white">
                              TOP 3D
                            </div>
                            <div className="grid grid-cols-2 gap-x-1 gap-y-1 text-center font-mono-num text-xs font-bold text-white">
                              {m.jitu3D.slice(0, 4).map((num) => (
                                <span key={`${m.id}-3d-${num}`}>{num}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  {/* Gold Summary Box: COLOK BEBAS + CB 2D + SHIO HARI INI */}
                  <div className="relative pt-4 rounded-2xl border border-amber-400/80 bg-gradient-to-b from-[#0C214A] to-[#06132E] p-3.5 shadow-[0_0_26px_rgba(245,158,11,0.3)] flex flex-col justify-between gap-3">
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-amber-200/80 bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 px-4 py-1 text-xs font-extrabold tracking-wider text-[#140B02] shadow-md">
                      COLOK BEBAS
                    </div>

                    <div className="mt-2 grid grid-cols-2 divide-x divide-amber-500/35 text-center">
                      <div className="px-2 flex flex-col items-center gap-1.5">
                        <span className="text-[10px] font-extrabold tracking-wider text-amber-300">
                          CB
                        </span>
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-300 bg-gradient-to-b from-[#45300A] to-[#1A1104] font-mono-num text-2xl font-extrabold text-[#FDE68A] shadow-[0_0_16px_rgba(245,158,11,0.45)]">
                          {cbSingle}
                        </span>
                      </div>
                      <div className="px-2 flex flex-col items-center gap-1.5">
                        <span className="text-[10px] font-extrabold tracking-wider text-amber-300">
                          CB 2D
                        </span>
                        <div className="flex items-center justify-center gap-1.5">
                          {cbPairDigits.map((d, idx) => (
                            <span
                              key={`cb2d-${idx}`}
                              className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-300 bg-gradient-to-b from-[#45300A] to-[#1A1104] font-mono-num text-2xl font-extrabold text-[#FDE68A] shadow-[0_0_16px_rgba(245,158,11,0.45)]"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-amber-500/30 pt-2.5 space-y-2 text-center">
                      <div className="inline-block rounded-full border border-amber-400/60 bg-amber-500/15 px-3 py-0.5 text-[10px] font-extrabold tracking-widest text-amber-300">
                        SHIO HARI INI
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {shioHighlights.map((shioName) => (
                          <div
                            key={shioName}
                            className="flex flex-col items-center justify-center rounded-xl border border-amber-400/50 bg-[#081938] px-1 py-2"
                          >
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-amber-300/70 bg-amber-500/20 text-[10px] font-extrabold text-[#FDE68A]">
                              {shioName.slice(0, 2).toUpperCase()}
                            </span>
                            <span className="mt-1 text-[10px] font-bold text-white truncate max-w-full">
                              {shioName}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Wish Card: MOLEKTOTO — Selamat Mencoba Semoga JP! */}
                  <div className="relative overflow-hidden rounded-2xl border border-sky-400/55 bg-gradient-to-br from-[#0B1E40] via-[#09152E] to-[#1A1308] p-5 flex flex-col items-center justify-center text-center gap-3 shadow-[0_0_24px_rgba(14,165,233,0.22)]">
                    <img
                      src="/images/logoweb.png"
                      alt="MOLEKTOTO"
                      referrerPolicy="no-referrer"
                      className="h-10 w-auto max-w-[195px] object-contain drop-shadow-[0_2px_10px_rgba(14,165,233,0.45)]"
                    />
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold italic text-slate-200">
                        Selamat Mencoba
                      </div>
                      <div className="font-luxury text-2xl sm:text-3xl font-extrabold tracking-wide bg-gradient-to-r from-cyan-300 via-sky-200 to-amber-300 bg-clip-text text-transparent">
                        Semoga JP!
                      </div>
                    </div>
                    <a
                      href={PORTAL_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-2 rounded-lg border border-amber-200/80 bg-gradient-to-b from-[#FDE68A] via-[#F59E0B] to-[#D97706] px-5 py-2 text-xs font-extrabold tracking-wider text-[#140B02] shadow-[0_0_16px_rgba(245,158,11,0.4)] hover:brightness-110 transition-all"
                    >
                      <LogIn className="h-3.5 w-3.5 stroke-[2.5]" />
                      <span>MASUK MOLEKTOTO</span>
                    </a>
                  </div>
                </div>

                {/* Bottom Trust Strip */}
                <div className="relative z-10 mt-6 pt-4 border-t border-sky-400/25 grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-bold text-slate-200">
                  <div className="flex items-center justify-center gap-2">
                    <Target className="h-4 w-4 text-cyan-300 shrink-0" />
                    <span>PREDIKSI HARIAN</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-sky-400 shrink-0" />
                    <span>7 PASARAN RESMI</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <Award className="h-4 w-4 text-amber-400 shrink-0" />
                    <span>BBFS 5 DIGIT</span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <Star className="h-4 w-4 text-amber-300 shrink-0" />
                    <span>UPDATE WAKTU WIB</span>
                  </div>
                </div>
              </section>
            );
          })()}

          {/* 1-by-1 Pasaran Selector Bar */}
          <div id="detail-pasaran-togel" className="space-y-3 scroll-mt-20">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cyan-100/80">
              <span>Pilih 1 pasaran untuk ditampilkan:</span>
              <span className="text-[#FCD34D] font-medium">
                {togel.markets.filter((m) => m.isOpenToday).length} dari 7 pasaran buka hari ini
              </span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto togel-scroll pb-1">
              {togel.markets.map((m) => {
                const active = activeMarket?.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedId(m.id)}
                    className={`rounded-lg px-4 py-2.5 text-xs font-bold tracking-wide whitespace-nowrap shrink-0 transition-colors border ${
                      active
                        ? 'border-amber-200 bg-gradient-to-b from-amber-300 via-amber-500 to-amber-600 text-[#140B02] shadow-[0_0_16px_rgba(245,158,11,0.4)]'
                        : 'border-sky-400/45 bg-[#081A3D] text-slate-100 hover:border-cyan-300 hover:bg-[#0D2A61]'
                    }`}
                  >
                    {m.no}. {m.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dedicated 1-by-1 Pasaran Prediction Card & Table */}
          {activeMarket && (
            <section className="rounded-2xl border border-sky-400/55 bg-gradient-to-b from-[#081B40] to-[#051026] shadow-[0_0_28px_rgba(14,165,233,0.2)] overflow-hidden">
              {/* Header */}
              <div className="border-b border-sky-400/35 px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#F59E0B]">
                    <span>Pasaran #{activeMarket.no}</span>
                    <span aria-hidden="true" className="text-sky-400/70">·</span>
                    <span className="font-mono-num">{activeMarket.periodNumber}</span>
                    <span aria-hidden="true" className="text-sky-400/70">·</span>
                    <span>{activeMarket.scheduleLabel}</span>
                    <span aria-hidden="true" className="text-sky-400/70">·</span>
                    <span className={`font-semibold ${statusTone(activeMarket.statusText)}`}>
                      {activeMarket.statusText}
                    </span>
                  </div>
                  <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-white mt-1">
                    {activeMarket.name}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-mono-num text-sky-200/80">
                    <span>Tutup: {activeMarket.closeTimeWib}</span>
                    <span aria-hidden="true">·</span>
                    <span>Result: {activeMarket.resultTimeWib}</span>
                    {activeMarket.slotLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{activeMarket.slotLabel}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#FCD34D]">
                      <Clock className="h-3 w-3" />
                      {getMarketCountdown(activeMarket, clock)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[11px] text-cyan-100/80">Referensi Result Sebelumnya</div>
                    <div className="font-mono-num text-xl font-bold tracking-[0.2em] text-[#F59E0B]">
                      {activeMarket.lastResult}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(activeMarket)}
                    className="inline-flex items-center gap-2 rounded-lg border border-sky-300/60 bg-[#0B2659] px-4 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-[#11357A] transition-colors whitespace-nowrap"
                  >
                    {copiedId === activeMarket.id ? (
                      <>
                        <Check className="h-4 w-4 text-sky-400" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Salin Angka
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-7">
                {/* BBFS 5 Digit & Stat Cells */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-5 space-y-3">
                    <div className="text-xs font-semibold text-[#F59E0B]">
                      BBFS Pilihan (5 Digit)
                    </div>
                    <GoldBallRow digits={activeMarket.bbfs} />
                    <p className="text-xs text-sky-200/80 leading-relaxed pt-1">
                      {activeMarket.analysisNote}
                    </p>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="rounded-xl border border-sky-400/35 bg-[#061430] p-4">
                      <div className="text-[11px] text-cyan-100/80">Angka Main</div>
                      <div className="mt-1 font-mono-num text-base font-bold text-white">
                        {activeMarket.angkaMain}
                      </div>
                    </div>
                    <div className="rounded-xl border border-sky-400/35 bg-[#061430] p-4">
                      <div className="text-[11px] text-cyan-100/80">Colok Bebas</div>
                      <div className="mt-1 font-mono-num text-base font-bold text-white">
                        {activeMarket.colokBebas}
                      </div>
                    </div>
                    <div className="rounded-xl border border-sky-400/35 bg-[#061430] p-4">
                      <div className="text-[11px] text-cyan-100/80">Colok Macau</div>
                      <div className="mt-1 font-mono-num text-base font-bold text-white">
                        {activeMarket.colokMacau}
                      </div>
                    </div>
                    <div className="rounded-xl border border-amber-400/60 bg-gradient-to-b from-[#2E2108] to-[#140E04] p-4">
                      <div className="text-[11px] text-[#F59E0B]">Shio Kuat</div>
                      <div className="mt-1 text-base font-bold text-[#FCD34D]">
                        {activeMarket.shio}
                      </div>
                    </div>
                    <div className="rounded-xl border border-sky-400/35 bg-[#061430] p-4">
                      <div className="text-[11px] text-cyan-100/80">Cadangan Twin</div>
                      <div className="mt-1 font-mono-num text-base font-bold text-white">
                        {activeMarket.twin}
                      </div>
                    </div>
                    <div className="rounded-xl border border-sky-400/35 bg-[#061430] p-4">
                      <div className="text-[11px] text-cyan-100/80">Kepala / Ekor</div>
                      <div className="mt-1 font-mono-num text-sm font-bold text-white leading-snug whitespace-nowrap">
                        K: {activeMarket.kepala}
                      </div>
                      <div className="font-mono-num text-sm font-bold text-[#F59E0B] leading-snug whitespace-nowrap">
                        E: {activeMarket.ekor}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4D / 3D / 2D Jitu */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-sky-400/30">
                  <div className="rounded-xl border border-sky-400/40 bg-[#061430] p-5 space-y-3">
                    <div className="text-xs font-semibold text-[#F59E0B]">Top 4D Jitu</div>
                    <div className="flex flex-wrap gap-2">
                      {activeMarket.jitu4D.map((num) => (
                        <span
                          key={num}
                          className="rounded-lg border border-amber-400/55 bg-[#1E1608] px-3 py-1.5 font-mono-num text-base font-bold tracking-widest text-[#FCD34D]"
                        >
                          {num}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-sky-400/40 bg-[#061430] p-5 space-y-3">
                    <div className="text-xs font-semibold text-[#F59E0B]">Top 3D Pilihan</div>
                    <div className="flex flex-wrap gap-2">
                      {activeMarket.jitu3D.map((num) => (
                        <span
                          key={num}
                          className="rounded-lg border border-sky-400/40 bg-[#0B224D] px-3 py-1.5 font-mono-num text-base font-bold tracking-widest text-white"
                        >
                          {num}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-sky-400/40 bg-[#061430] p-5 space-y-3">
                    <div className="text-xs font-semibold text-[#F59E0B]">Top 2D Bom</div>
                    <div className="flex flex-wrap gap-2">
                      {activeMarket.jitu2D.map((num) => (
                        <span
                          key={num}
                          className="rounded-lg border border-sky-400/40 bg-[#0B224D] px-2.5 py-1.5 font-mono-num text-sm font-bold tracking-wider text-white"
                        >
                          {num}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Tabel Shio 2026 — 12 kotak individual rapi & mewah */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-luxury text-xl sm:text-2xl font-bold text-[#FCD34D]">
                  Tabel Shio Lengkap 2026
                </h2>
                <p className="text-xs text-cyan-100/80 mt-1">
                  Tahun Kuda (01 – 00) · Kotak emas menandakan Shio Kuat untuk pasaran{' '}
                  <strong className="text-white">{activeMarket?.name}</strong>
                </p>
              </div>
              {activeMarket && (
                <div className="text-xs text-[#F59E0B] font-semibold">
                  Shio Kuat Hari Ini: {activeMarket.shio}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {SHIO_TABLE_2026.map((row) => {
                const isHighlighted = activeMarket?.shio === row.name;
                return (
                  <div
                    key={row.name}
                    className={`rounded-xl border overflow-hidden transition-colors ${
                      isHighlighted
                        ? 'border-amber-400 bg-gradient-to-b from-[#2E2108] to-[#120D05] shadow-[0_0_20px_rgba(245,158,11,0.3)]'
                        : 'border-sky-400/45 bg-[#07193B] hover:border-cyan-300/75'
                    }`}
                  >
                    <div
                      className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${
                        isHighlighted
                          ? 'border-amber-400/50 bg-[#261B07]'
                          : 'border-sky-400/30 bg-[#0A2352]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono-num text-xs font-bold text-[#F59E0B]">
                          {String(row.urut).padStart(2, '0')}
                        </span>
                        <h3
                          className={`font-luxury text-base font-bold truncate ${
                            isHighlighted ? 'text-[#FCD34D]' : 'text-white'
                          }`}
                        >
                          {row.name}
                        </h3>
                      </div>
                      {isHighlighted && (
                        <span className="text-[11px] font-semibold text-[#FCD34D] whitespace-nowrap shrink-0">
                          Kuat
                        </span>
                      )}
                    </div>

                    <div className="p-3.5 grid grid-cols-5 gap-1.5">
                      {row.numbers.map((num) => (
                        <span
                          key={num}
                          className={`flex h-9 items-center justify-center rounded-md border font-mono-num text-xs font-bold ${
                            isHighlighted
                              ? 'border-amber-400/60 bg-[#1B1306] text-[#FDE68A]'
                              : 'border-sky-400/35 bg-[#05122B] text-white'
                          }`}
                        >
                          {num}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Compact Jadwal 7 Pasaran Directory Table */}
          <section className="rounded-2xl border border-sky-400/50 bg-[#07193B] overflow-hidden shadow-[0_0_24px_rgba(14,165,233,0.18)]">
            <div className="border-b border-sky-400/35 bg-[#0A2352] px-6 py-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-luxury text-lg font-bold text-[#FCD34D]">
                Jadwal Buka & Result 7 Pasaran WIB
              </h2>
              <span className="text-xs text-cyan-100/80">
                Klik baris untuk membuka prediksi pasaran tersebut di atas
              </span>
            </div>

            <div className="overflow-x-auto togel-scroll">
              <table className="w-full min-w-[780px] text-sm">
                <thead>
                  <tr className="border-b border-sky-400/30 text-xs text-sky-200/80">
                    <th className="py-3 pl-6 pr-2 text-left font-medium w-12">No.</th>
                    <th className="py-3 px-3 text-left font-medium w-40">Pasaran</th>
                    <th className="py-3 px-3 text-left font-medium">Hari Buka</th>
                    <th className="py-3 px-3 text-center font-medium w-28">Tutup WIB</th>
                    <th className="py-3 px-3 text-center font-medium w-28">Result WIB</th>
                    <th className="py-3 px-3 text-center font-medium w-28">BBFS 5D</th>
                    <th className="py-3 pl-3 pr-6 text-right font-medium w-40">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-400/20">
                  {togel.markets.map((m) => {
                    const isSelected = activeMarket?.id === m.id;
                    return (
                      <tr
                        key={m.id}
                        onClick={() => {
                          setSelectedId(m.id);
                          window.scrollTo({ top: 180, behavior: 'smooth' });
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#0D2E6B]' : 'hover:bg-[#0B2659]'
                        }`}
                      >
                        <td className="py-3.5 pl-6 pr-2 font-mono-num text-[#F59E0B] font-semibold">
                          {m.no}.
                        </td>
                        <td className="py-3.5 px-3 font-bold text-white">{m.name}</td>
                        <td className="py-3.5 px-3 text-xs text-slate-100">{m.scheduleLabel}</td>
                        <td className="py-3.5 px-3 text-center font-mono-num text-white whitespace-nowrap">
                          {m.closeTimeWib}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono-num text-[#FCD34D] whitespace-nowrap">
                          {m.resultTimeWib}
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono-num font-bold tracking-widest text-white">
                          {m.bbfs.slice(0, 5)}
                        </td>
                        <td className="py-3.5 pl-3 pr-6 text-right">
                          <div className={`text-xs font-semibold ${statusTone(m.statusText)}`}>
                            {m.statusText}
                          </div>
                          <div className="font-mono-num text-[11px] text-cyan-100/80">
                            {getMarketCountdown(m, clock)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Disclaimer */}
      <p className="text-xs text-sky-200/75 text-center leading-relaxed max-w-2xl mx-auto">
        Seluruh angka prediksi disusun sebagai referensi statistik harian otomatis berdasarkan rotasi tanggal WIB. Utamakan keputusan bijak dan tetap jadikan angka sebagai hiburan.
      </p>
    </div>
  );
}

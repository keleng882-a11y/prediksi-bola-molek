import { LogIn, Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { NavView } from '../types';

interface TopNavProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
}

const NAV_ITEMS: Array<{ id: NavView; label: string }> = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'prediksi', label: 'Prediksi Bola' },
  { id: 'liveskor', label: 'Live Skor' },
  { id: 'klasemen', label: 'Klasemen' },
  { id: 'togel', label: 'Prediksi Togel' },
];

export default function TopNav({ activeView, onSelectView }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const isTogel = activeView === 'togel';

  const handleNav = (view: NavView) => {
    onSelectView(view);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-200 ${
        isTogel
          ? 'bg-[#061533]/94 border-sky-400/45'
          : 'bg-[#091224]/92 border-[#263E66]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Linked logo image */}
        <a
          href="https://molektoto01a.com/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="MOLEKTOTO - Kunjungi situs resmi"
          className="flex items-center whitespace-nowrap shrink-0 transition-all hover:opacity-95 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
        >
          {!logoFailed ? (
            <img
              src="/images/logoweb.png"
              alt="MOLEKTOTO"
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="h-10 sm:h-11 w-auto max-w-[215px] object-contain drop-shadow-[0_2px_10px_rgba(14,165,233,0.28)]"
            />
          ) : (
            <img
              src="https://recipeseasy.info/image/MOLEKTOTO/faviconmolek.png"
              alt="MOLEKTOTO"
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-lg object-contain"
            />
          )}
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-4 lg:gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            const isTogelItem = item.id === 'togel';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 ${
                  isTogel
                    ? active
                      ? 'text-[#FCD34D] focus-visible:outline-[#F59E0B]'
                      : 'text-sky-200/80 hover:text-white focus-visible:outline-[#F59E0B]'
                    : active
                      ? isTogelItem
                        ? 'text-[#FCD34D] focus-visible:outline-[#F59E0B]'
                        : 'text-white focus-visible:outline-sky-400'
                      : isTogelItem
                        ? 'text-[#F59E0B] hover:text-[#FCD34D] focus-visible:outline-[#F59E0B]'
                        : 'text-slate-300 hover:text-slate-100 focus-visible:outline-sky-400'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className={`absolute inset-x-0 -bottom-[17px] h-[2px] ${
                      isTogel || isTogelItem ? 'bg-[#F59E0B]' : 'bg-sky-500'
                    }`}
                  />
                )}
              </button>
            );
          })}

          <a
            href="https://molektoto01a.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="banner-sheen-gold relative overflow-hidden inline-flex items-center gap-2 rounded-lg border border-[#FDE68A]/75 bg-gradient-to-b from-[#FDE68A] via-[#F59E0B] to-[#D97706] px-5 py-2 text-xs font-extrabold tracking-widest text-[#140B02] shadow-[0_0_20px_rgba(245,158,11,0.35)] transition-all duration-150 hover:brightness-110 hover:shadow-[0_0_26px_rgba(245,158,11,0.55)] hover:-translate-y-[1px] active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
          >
            <LogIn className="relative z-10 h-3.5 w-3.5 stroke-[2.5]" />
            <span className="relative z-10">LOGIN</span>
          </a>
        </nav>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Buka menu navigasi"
          className={`inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
            isTogel
              ? 'border-sky-400/45 text-[#FCD34D] hover:bg-[#0B2659]'
              : 'border-[#2A446F] text-slate-200 hover:bg-[#192C4E]'
          }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation dropdown */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi Mobile"
          className={`md:hidden border-t px-4 py-3 ${
            isTogel
              ? 'bg-[#061533] border-sky-400/45'
              : 'bg-[#0D182E] border-[#263E66]'
          }`}
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    isTogel
                      ? active
                        ? 'bg-sky-500/20 text-[#FCD34D]'
                        : 'text-[#C2B69B] hover:bg-[#0B2659] hover:text-white'
                      : active
                        ? 'bg-sky-500/15 text-cyan-300'
                        : item.id === 'togel'
                          ? 'text-[#F59E0B] hover:bg-[#19130A]'
                          : 'text-slate-300 hover:bg-[#192C4E] hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="text-xs font-mono-num">Aktif</span>}
                </button>
              );
            })}

            <a
              href="https://molektoto01a.com/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-2 banner-sheen-gold relative overflow-hidden flex items-center justify-center gap-2 rounded-lg border border-[#FDE68A]/75 bg-gradient-to-b from-[#FDE68A] via-[#F59E0B] to-[#D97706] px-4 py-2.5 text-sm font-extrabold tracking-widest text-[#140B02] shadow-[0_0_18px_rgba(245,158,11,0.3)] transition-all hover:brightness-110"
            >
              <LogIn className="relative z-10 h-4 w-4 stroke-[2.5]" />
              <span className="relative z-10">LOGIN</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

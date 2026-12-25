import type { ReactNode } from 'react';
import { FootballBannerFX } from './BannerEffects';

interface MenuBannerProps {
  imageUrl: string;
  imageAlt: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  variant?: 'emerald' | 'sapphire' | 'gold';
  rightSlot?: ReactNode;
  children?: ReactNode;
  minHeightClass?: string;
}

export default function MenuBanner({
  imageUrl,
  imageAlt,
  eyebrow,
  title,
  subtitle,
  variant = 'emerald',
  rightSlot,
  children,
  minHeightClass = 'min-h-[210px] sm:min-h-[235px]',
}: MenuBannerProps) {
  const isGold = variant === 'gold';
  const isSapphire = variant === 'sapphire';

  return (
    <section
      className={`relative overflow-hidden rounded-2xl border ${
        isGold
          ? 'border-[#F59E0B]/60 bg-[#111014] banner-sheen-gold banner-frame-glow-gold'
          : isSapphire
            ? 'border-sky-400/50 bg-[#091220] banner-sheen banner-frame-glow'
            : 'border-cyan-400/45 bg-[#101E3A] banner-sheen banner-frame-glow'
      }`}
    >
      {/* Luminous bright backdrop */}
      <img
        src={imageUrl}
        alt={imageAlt}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center banner-ken-burns brightness-115 contrast-105 opacity-85"
      />

      {/* Signature MOLEKTOTO light duotone wash: Blue left -> Amber Orange right */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${
          isGold
            ? 'bg-gradient-to-r from-[#0052C2]/48 via-[#0A1F4A]/32 to-[#D97706]/38'
            : 'bg-gradient-to-r from-[#0059D6]/46 via-[#07265C]/28 to-[#E07B00]/34'
        }`}
      />

      {/* Brighter ambient breathing light orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-10 h-72 w-72 rounded-full bg-[#0099FF]/38 blur-3xl banner-glow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-[#F59E0B]/35 blur-3xl banner-glow"
      />

      {/* Balanced contrast scrim (clear text left, bright vivid artwork right) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#040E22]/78 via-[#040E22]/36 to-transparent"
      />

      {/* Luminous top & bottom horizon hairline glows */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-400 shadow-[0_0_14px_rgba(14,165,233,0.75)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.7)]"
      />

      {/* Animated floating soccer ball & spark effects */}
      <FootballBannerFX compact />

      <div
        className={`relative z-10 ${minHeightClass} p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6`}
      >
        <div className="max-w-2xl space-y-2.5 [text-shadow:0_2px_8px_rgba(0,0,0,0.92),0_0_16px_rgba(0,0,0,0.72)]">
          <div
            className={`text-xs font-bold tracking-wide ${
              isGold ? 'text-amber-200' : isSapphire ? 'text-cyan-200' : 'text-sky-200'
            }`}
          >
            {eyebrow}
          </div>
          <h1
            className={`font-extrabold tracking-tight leading-[1.12] [text-wrap:balance] ${
              isGold
                ? 'font-luxury text-3xl sm:text-4xl lg:text-[2.6rem] text-[#FFFBEB]'
                : 'font-display text-2xl sm:text-3xl lg:text-[2.45rem] text-white'
            }`}
          >
            {title}
          </h1>
          <p
            className={`text-sm sm:text-[15px] font-medium leading-relaxed max-w-xl ${
              isGold ? 'text-amber-50/95' : 'text-slate-100'
            }`}
          >
            {subtitle}
          </p>
          {children}
        </div>

        {rightSlot && <div className="w-full lg:w-auto shrink-0">{rightSlot}</div>}
      </div>
    </section>
  );
}

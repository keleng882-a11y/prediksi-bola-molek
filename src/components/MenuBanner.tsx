import type { ReactNode } from 'react';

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
      {/* Slowly drifting luminous backdrop */}
      <img
        src={imageUrl}
        alt={imageAlt}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center banner-ken-burns brightness-110 contrast-110 mix-blend-luminosity opacity-55"
      />

      {/* Signature MOLEKTOTO duotone wash: Blue left -> Amber Orange right */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${
          isGold
            ? 'bg-gradient-to-r from-[#0052C2]/70 via-[#0A1F4A]/55 to-[#D97706]/65'
            : 'bg-gradient-to-r from-[#0059D6]/72 via-[#07265C]/52 to-[#E07B00]/60'
        }`}
      />

      {/* Brighter ambient breathing light orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-10 h-72 w-72 rounded-full bg-[#0099FF]/50 blur-3xl banner-glow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-[#F59E0B]/48 blur-3xl banner-glow"
      />

      {/* Balanced contrast scrim (clear text left, radiant artwork right) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#061229]/82 via-[#061229]/40 to-transparent"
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

      <div
        className={`relative z-10 ${minHeightClass} p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6`}
      >
        <div className="max-w-2xl space-y-2.5">
          <div
            className={`text-xs font-semibold drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] ${
              isGold ? 'text-[#FCD34D]' : isSapphire ? 'text-cyan-300' : 'text-sky-300'
            }`}
          >
            {eyebrow}
          </div>
          <h1
            className={`font-extrabold tracking-tight leading-[1.12] [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)] ${
              isGold
                ? 'font-luxury text-3xl sm:text-4xl lg:text-[2.6rem] text-[#FFFBEB]'
                : 'font-display text-2xl sm:text-3xl lg:text-[2.35rem] text-white'
            }`}
          >
            {title}
          </h1>
          <p
            className={`text-sm sm:text-[15px] leading-relaxed max-w-xl ${
              isGold ? 'text-[#C8BEAA]' : 'text-slate-300'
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

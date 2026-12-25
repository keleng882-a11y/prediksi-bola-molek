import { useId } from 'react';

interface SoccerBallSvgProps {
  className?: string;
  glowColor?: 'blue' | 'gold' | 'cyan';
}

function SoccerBallSvg({ className = 'h-12 w-12', glowColor = 'blue' }: SoccerBallSvgProps) {
  const gradId = useId();
  const dropShadow =
    glowColor === 'gold'
      ? 'drop-shadow-[0_0_16px_rgba(251,191,36,0.75)]'
      : glowColor === 'cyan'
        ? 'drop-shadow-[0_0_14px_rgba(34,211,238,0.75)]'
        : 'drop-shadow-[0_0_16px_rgba(56,189,248,0.8)]';
  const rimColor = glowColor === 'gold' ? '#FCD34D' : glowColor === 'cyan' ? '#67E8F9' : '#7DD3FC';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${className} ${dropShadow}`}
    >
      <circle cx="32" cy="32" r="29" fill={`url(#${gradId})`} stroke={rimColor} strokeWidth="1.5" />
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#DCE7F5" />
          <stop offset="100%" stopColor="#7C92B2" />
        </radialGradient>
      </defs>
      {/* Center pentagon */}
      <polygon points="32,20 42,27 38,39 26,39 22,27" fill="#0F1F3A" />
      {/* Seam lines */}
      <path
        d="M32 20V5M42 27L56 22M38 39L47 52M26 39L17 52M22 27L8 22"
        stroke="#0F1F3A"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Edge partial pentagons */}
      <path d="M24 5L32 10L40 5" fill="#172A4B" />
      <path d="M56 17L52 24L59 31" fill="#172A4B" />
      <path d="M8 17L12 24L5 31" fill="#172A4B" />
      <path d="M44 55L45 48L53 47" fill="#172A4B" />
      <path d="M20 55L19 48L11 47" fill="#172A4B" />
      {/* Top specular highlight */}
      <ellipse cx="23" cy="18" rx="9" ry="5" fill="#FFFFFF" fillOpacity="0.45" transform="rotate(-24 23 18)" />
    </svg>
  );
}

export function FootballBannerFX({ compact = false }: { compact?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-[5]">
      {/* Top-right glowing spinning soccer ball */}
      <div
        className={`absolute ${
          compact ? 'top-4 right-8 opacity-85' : 'top-5 right-10 sm:right-20 opacity-90'
        } fx-ball-float`}
      >
        <div className="fx-ball-spin">
          <SoccerBallSvg
            className={compact ? 'h-10 w-10 sm:h-12 sm:w-12' : 'h-12 w-12 sm:h-16 sm:w-16'}
            glowColor="blue"
          />
        </div>
      </div>

      {/* Mid-right secondary amber-gold soccer ball */}
      <div
        className={`hidden sm:block absolute ${
          compact ? 'bottom-4 right-28 opacity-75' : 'top-20 right-[34%] lg:right-[30%] opacity-80'
        } fx-ball-float-alt`}
      >
        <div className="fx-ball-spin-reverse">
          <SoccerBallSvg
            className={compact ? 'h-7 w-7' : 'h-8 w-8 sm:h-10 sm:w-10'}
            glowColor="gold"
          />
        </div>
      </div>

      {/* Subtle drifting stadium light sparks */}
      <span className="fx-spark absolute top-[22%] right-[18%] h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_#22D3EE]" />
      <span className="fx-spark-delay absolute top-[62%] right-[24%] h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_10px_#FCD34D]" />
      <span className="fx-spark-slow absolute top-[35%] right-[40%] h-1 w-1 rounded-full bg-white shadow-[0_0_8px_#FFFFFF]" />
      <span className="fx-spark-delay absolute bottom-[28%] left-[44%] h-1 w-1 rounded-full bg-sky-300 shadow-[0_0_8px_#38BDF8]" />
    </div>
  );
}

interface TogelOrbProps {
  num: string;
  theme: 'gold' | 'cyan' | 'red' | 'blue';
  sizeClass: string;
}

function TogelOrb({ num, theme, sizeClass }: TogelOrbProps) {
  const palette = {
    gold: {
      shell: 'from-amber-200 via-amber-400 to-amber-700 border-amber-200',
      shadow: 'shadow-[0_0_20px_rgba(245,158,11,0.7)]',
      inner: 'text-[#140B02]',
    },
    cyan: {
      shell: 'from-cyan-200 via-sky-400 to-blue-700 border-cyan-200',
      shadow: 'shadow-[0_0_20px_rgba(34,211,238,0.7)]',
      inner: 'text-[#041226]',
    },
    red: {
      shell: 'from-rose-300 via-red-500 to-rose-900 border-rose-200',
      shadow: 'shadow-[0_0_18px_rgba(244,63,94,0.65)]',
      inner: 'text-[#21040B]',
    },
    blue: {
      shell: 'from-sky-300 via-blue-600 to-indigo-950 border-sky-200',
      shadow: 'shadow-[0_0_18px_rgba(59,130,246,0.7)]',
      inner: 'text-[#04102B]',
    },
  }[theme];

  return (
    <div
      className={`relative flex items-center justify-center rounded-full border-2 bg-gradient-to-br ${palette.shell} ${palette.shadow} ${sizeClass}`}
    >
      {/* Glossy top-left sheen */}
      <span
        aria-hidden="true"
        className="absolute top-[12%] left-[18%] h-[28%] w-[36%] -rotate-25 rounded-full bg-white/60 blur-[1px]"
      />
      {/* Crisp white inner number medallion */}
      <span
        className={`relative flex h-[54%] w-[54%] items-center justify-center rounded-full bg-white/95 font-mono-num font-black leading-none shadow-inner ${palette.inner}`}
      >
        {num}
      </span>
    </div>
  );
}

export function TogelBannerFX() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-[5]">
      {/* Right-side floating glossy 3D numbered lottery balls cluster */}
      <div className="hidden sm:block absolute top-5 right-8 md:right-14 fx-ball-float">
        <TogelOrb num="7" theme="gold" sizeClass="h-14 w-14 md:h-16 md:w-16 text-lg md:text-xl" />
      </div>
      <div className="hidden sm:block absolute bottom-5 right-24 md:right-36 fx-ball-float-alt">
        <TogelOrb num="8" theme="cyan" sizeClass="h-12 w-12 md:h-14 md:w-14 text-base md:text-lg" />
      </div>
      <div className="hidden md:block absolute top-14 right-44 lg:right-56 fx-ball-float-slow">
        <TogelOrb num="5" theme="red" sizeClass="h-11 w-11 text-sm" />
      </div>
      <div className="hidden lg:block absolute bottom-7 right-10 fx-ball-float-alt">
        <TogelOrb num="9" theme="blue" sizeClass="h-11 w-11 text-sm" />
      </div>
      {/* Mobile subtle single orb */}
      <div className="sm:hidden absolute top-4 right-4 fx-ball-float opacity-90">
        <TogelOrb num="7" theme="gold" sizeClass="h-11 w-11 text-sm" />
      </div>

      {/* Shimmering gold & cyan stardust sparks */}
      <span className="fx-spark absolute top-[20%] right-[14%] h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_12px_#FCD34D]" />
      <span className="fx-spark-delay absolute top-[58%] right-[20%] h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_#22D3EE]" />
      <span className="fx-spark-slow absolute top-[36%] right-[36%] h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_10px_#FFFFFF]" />
      <span className="fx-spark-delay absolute bottom-[22%] right-[46%] h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_10px_#FDE68A]" />
      <span className="fx-spark absolute top-[28%] left-[52%] h-1 w-1 rounded-full bg-cyan-200 shadow-[0_0_8px_#67E8F9]" />
    </div>
  );
}

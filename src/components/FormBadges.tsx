import { AlertCircle, RefreshCw } from 'lucide-react';

export function FormStrip({ form }: { form: string[] }) {
  return (
    <div className="inline-flex items-center gap-1" aria-label="Lima laga terakhir">
      {form.slice(0, 5).map((res, idx) => {
        const up = res.toUpperCase();
        const label = up === 'W' ? 'M' : up === 'D' ? 'S' : up === 'L' ? 'K' : up;
        const style =
          label === 'M'
            ? 'bg-sky-500/15 text-cyan-300 border-sky-500/35'
            : label === 'S'
              ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              : 'bg-rose-500/15 text-rose-300 border-rose-500/30';
        return (
          <span
            key={idx}
            title={label === 'M' ? 'Menang' : label === 'S' ? 'Seri' : 'Kalah'}
            className={`inline-flex h-5 w-5 items-center justify-center rounded border text-[11px] font-mono-num font-semibold ${style}`}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

export function DataLoadingSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="rounded-xl border border-[#2A446F] bg-[#12213D] overflow-hidden">
      <div className="border-b border-[#2A446F] px-5 py-4 flex items-center justify-between">
        <div className="h-5 w-48 rounded bg-[#263E66] animate-pulse" />
        <div className="h-4 w-28 rounded bg-[#263E66] animate-pulse" />
      </div>
      <div className="divide-y divide-[#263E66]">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="grid grid-cols-12 gap-4 px-5 py-4 items-center">
            <div className="col-span-2 h-4 rounded bg-[#263E66] animate-pulse" />
            <div className="col-span-4 h-4 rounded bg-[#263E66] animate-pulse" />
            <div className="col-span-2 h-4 rounded bg-[#263E66] animate-pulse" />
            <div className="col-span-2 h-4 rounded bg-[#263E66] animate-pulse" />
            <div className="col-span-2 h-4 rounded bg-[#263E66] animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DataErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-xl border border-rose-500/30 bg-[#181216] p-8 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold text-white">Gagal Memuat Data Sepak Bola</h3>
      <p className="mx-auto mt-2 max-w-lg text-sm text-slate-300 leading-relaxed">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-[#04101F] hover:bg-sky-400 transition-colors"
      >
        <RefreshCw className="h-4 w-4" />
        Coba Muat Ulang
      </button>
    </div>
  );
}

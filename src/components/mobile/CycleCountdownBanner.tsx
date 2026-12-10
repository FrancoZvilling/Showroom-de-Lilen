import { useState } from 'react';
import { ChevronRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCountdown } from '@/hooks/useCatalogData';
import type { CycleWithBrand } from '@/types';

interface CycleCountdownBannerProps {
  cycles: CycleWithBrand[];
  loading: boolean;
  error: string | null;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function CycleCountdownBanner({
  cycles,
  loading,
  error,
}: CycleCountdownBannerProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const safeIndex = selectedIndex < cycles.length ? selectedIndex : 0;
  const activeCycle = cycles[safeIndex] ?? null;
  const countdown = useCountdown(activeCycle?.ends_at ?? null);

  if (loading) {
    return (
      <div
        aria-busy="true"
        className="h-28 w-full animate-pulse rounded-2xl bg-sand/70"
      />
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose/40 bg-pure px-4 py-3 text-xs text-charcoal">
        No pudimos mostrar el cierre de ciclo: {error}
      </div>
    );
  }

  if (!activeCycle) {
    return null;
  }

  return (
    <section
      aria-label="Cierre de ciclo por marca"
      className="rounded-2xl border border-sand-deep bg-gradient-to-br from-pure via-ivory to-sand/70 p-3.5 shadow-boutique a11y-surface"
    >
      {/* Selector compacto de marcas con ciclo activo */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
        {cycles.map((cycle, index) => {
          const isSelected = index === safeIndex;
          return (
            <button
              key={cycle.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                isSelected
                  ? 'bg-charcoal text-pure'
                  : 'bg-sand/70 text-charcoal/75 hover:bg-sand'
              }`}
            >
              {cycle.brand.name}
            </button>
          );
        })}
      </div>

      {/* Información del cierre y cuenta regresiva */}
      <div className="mt-1 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-gold">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              Cierre {activeCycle.name} · {activeCycle.brand.name}
            </span>
          </div>

          <div
            aria-live="off"
            className="mt-1.5 flex items-baseline gap-1.5 font-sans text-sm font-bold text-charcoal"
          >
            <span className="rounded-lg bg-pure px-2 py-0.5 border border-sand-deep">
              {countdown.days}d
            </span>
            <span className="text-gold">:</span>
            <span className="rounded-lg bg-pure px-2 py-0.5 border border-sand-deep">
              {pad(countdown.hours)}h
            </span>
            <span className="text-gold">:</span>
            <span className="rounded-lg bg-pure px-2 py-0.5 border border-sand-deep">
              {pad(countdown.minutes)}m
            </span>
            <span className="text-xs font-medium text-charcoal/55 a11y-muted">
              {pad(countdown.seconds)}s
            </span>
          </div>
        </div>

        <Link
          to={`/catalogo?marca=${encodeURIComponent(activeCycle.brand.slug)}&ofertas=1`}
          className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-rose px-3.5 py-2 text-xs font-semibold text-pure hover:bg-rose-hover transition-colors a11y-cta"
        >
          <span>Promos</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}

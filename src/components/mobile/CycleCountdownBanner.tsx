import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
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

function AtelierClockSvg({ hours, minutes }: { hours: number; minutes: number }) {
  const hourAngle = ((hours % 12) + minutes / 60) * 30;
  const minuteAngle = minutes * 6;

  return (
    <svg
      viewBox="0 0 40 40"
      width="40"
      height="40"
      aria-hidden="true"
      className="h-10 w-10 shrink-0 drop-shadow-[0_1px_2px_rgba(44,42,41,0.14)]"
    >
      <defs>
        <linearGradient id="atelier-bezel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EAD6A6" />
          <stop offset="50%" stopColor="#B69B66" />
          <stop offset="100%" stopColor="#8A6F3B" />
        </linearGradient>
      </defs>

      {/* Bisel dorado doble */}
      <circle cx="20" cy="20" r="19" fill="url(#atelier-bezel)" />
      <circle cx="20" cy="20" r="16.8" fill="#FFFDF9" />
      <circle
        cx="20"
        cy="20"
        r="15.2"
        fill="none"
        stroke="#B69B66"
        strokeOpacity="0.35"
        strokeWidth="0.6"
      />

      {/* 12 marcas horarias grabadas */}
      {Array.from({ length: 12 }, (_, idx) => {
        const angle = idx * 30;
        const isCardinal = idx % 3 === 0;
        return (
          <line
            key={idx}
            x1="20"
            y1={isCardinal ? '5.4' : '6.3'}
            x2="20"
            y2={isCardinal ? '8.4' : '7.7'}
            stroke={isCardinal ? '#8A6F3B' : '#B69B66'}
            strokeWidth={isCardinal ? '1.2' : '0.75'}
            strokeLinecap="round"
            transform={`rotate(${angle} 20 20)`}
          />
        );
      })}

      {/* Manecilla de hora */}
      <line
        x1="20"
        y1="20"
        x2="20"
        y2="12.2"
        stroke="#2C2A29"
        strokeWidth="1.5"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 20 20)`}
      />

      {/* Manecilla de minuto */}
      <line
        x1="20"
        y1="20"
        x2="20"
        y2="8.8"
        stroke="#2C2A29"
        strokeWidth="1.1"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} 20 20)`}
      />

      {/* Segundero fino dorado vivo (animación 100% GPU) */}
      <line
        x1="20"
        y1="23"
        x2="20"
        y2="7.8"
        stroke="#C68D8B"
        strokeWidth="0.85"
        strokeLinecap="round"
        className="atelier-clock-second"
      />

      {/* Eje central dorado */}
      <circle cx="20" cy="20" r="1.7" fill="#B69B66" />
      <circle cx="20" cy="20" r="0.7" fill="#FFFDF9" />
    </svg>
  );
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
        className="h-[68px] w-full animate-pulse rounded-[6px] bg-[#FAF8F5]/75"
      />
    );
  }

  if (error || !activeCycle) {
    return null;
  }

  const handlePrevBrand = () => {
    if (cycles.length <= 1) return;
    setSelectedIndex((prev) => (prev - 1 + cycles.length) % cycles.length);
  };

  const handleNextBrand = () => {
    if (cycles.length <= 1) return;
    setSelectedIndex((prev) => (prev + 1) % cycles.length);
  };

  return (
    <section
      aria-label="Placa de cierre de ciclo vigente"
      className="relative rounded-[6px] border border-[#B69B66]/75 bg-gradient-to-b from-[#FFFDF9]/94 via-[#F9F3E9]/92 to-[#EFE4D3]/94 px-3.5 py-2.5 shadow-[0_8px_20px_-10px_rgba(44,42,41,0.34)] a11y-surface"
    >
      {/* Doble filete interior grabado estilo placa de atelier */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[4px] rounded-[3px] border border-[#B69B66]/35"
      />

      {/* 4 micro-remaches de bronce en las esquinas */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[7px] left-[7px] h-1 w-1 rounded-full bg-[#B69B66]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[7px] right-[7px] h-1 w-1 rounded-full bg-[#B69B66]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[7px] left-[7px] h-1 w-1 rounded-full bg-[#B69B66]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-[7px] bottom-[7px] h-1 w-1 rounded-full bg-[#B69B66]/75"
      />

      <div className="relative flex items-center gap-3">
        {/* Reloj analógico artesanal en SVG */}
        <AtelierClockSvg hours={countdown.hours} minutes={countdown.minutes} />

        {/* Datos grabados de marca, ciclo y tiempo restante */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <div className="flex min-w-0 items-baseline gap-1.5">
              <span className="truncate font-serif text-[1.05rem] font-semibold leading-none text-charcoal">
                {activeCycle.brand.name}
              </span>
              <span className="truncate font-serif text-xs italic text-[#8A6F3B]">
                {activeCycle.name}
              </span>
            </div>

            {cycles.length > 1 && (
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={handlePrevBrand}
                  aria-label="Ver cierre de marca anterior"
                  className="flex h-6 w-6 items-center justify-center rounded text-[#8A6F3B] hover:bg-[#B69B66]/15 active:scale-90 transition-transform"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextBrand}
                  aria-label="Ver cierre de marca siguiente"
                  className="flex h-6 w-6 items-center justify-center rounded text-[#8A6F3B] hover:bg-[#B69B66]/15 active:scale-90 transition-transform"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-charcoal/80 tabular-nums a11y-muted">
              Cierra en{' '}
              <strong className="font-semibold text-charcoal">
                {countdown.days}d
              </strong>
              <span className="mx-1 text-gold">·</span>
              <strong className="font-semibold text-charcoal">
                {pad(countdown.hours)}h
              </strong>
              <span className="mx-1 text-gold">·</span>
              <strong className="font-semibold text-charcoal">
                {pad(countdown.minutes)}m
              </strong>
            </p>

            <Link
              to={`/catalogo?marca=${encodeURIComponent(activeCycle.brand.slug)}&ofertas=1`}
              className="inline-flex shrink-0 items-center gap-1 border-b border-rose/50 pb-px text-[11px] font-semibold text-rose hover:text-rose-hover transition-colors"
            >
              <span>Promos</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Micro-indicador discreto de marcas */}
      {cycles.length > 1 && (
        <div
          aria-hidden="true"
          className="relative mt-2 flex items-center justify-center gap-1"
        >
          {cycles.map((cycle, idx) => (
            <span
              key={cycle.id}
              className={`h-[3px] rounded-full transition-opacity ${
                idx === safeIndex
                  ? 'w-3.5 bg-gold opacity-100'
                  : 'w-1 bg-gold opacity-35'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

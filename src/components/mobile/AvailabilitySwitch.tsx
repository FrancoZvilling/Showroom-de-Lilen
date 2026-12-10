import { CheckCircle2, Sparkles } from 'lucide-react';
import { usePreferencesStore } from '@/store/usePreferencesStore';

interface AvailabilitySwitchProps {
  immediateCount?: number;
  totalCount?: number;
}

export function AvailabilitySwitch({
  immediateCount,
  totalCount,
}: AvailabilitySwitchProps) {
  const onlyImmediateStock = usePreferencesStore((state) => state.onlyImmediateStock);
  const setOnlyImmediateStock = usePreferencesStore(
    (state) => state.setOnlyImmediateStock,
  );

  return (
    <div className="rounded-2xl border border-sand-deep bg-pure p-2 shadow-boutique a11y-surface">
      <div
        role="group"
        aria-label="Filtrar por disponibilidad"
        className="grid grid-cols-2 gap-1.5"
      >
        <button
          type="button"
          onClick={() => setOnlyImmediateStock(false)}
          aria-pressed={!onlyImmediateStock}
          className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-all ${
            !onlyImmediateStock
              ? 'bg-charcoal text-pure shadow-sm'
              : 'text-charcoal/75 hover:bg-sand/50 a11y-muted'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>
            Todo el catálogo
            {typeof totalCount === 'number' ? ` (${totalCount})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setOnlyImmediateStock(true)}
          aria-pressed={onlyImmediateStock}
          className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-all ${
            onlyImmediateStock
              ? 'bg-sage text-pure shadow-sm'
              : 'text-charcoal/75 hover:bg-sand/50 a11y-muted'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>
            Entrega Inmediata
            {typeof immediateCount === 'number' ? ` (${immediateCount})` : ''}
          </span>
        </button>
      </div>

      <p className="mt-1.5 px-2 pb-0.5 text-center text-[11px] text-charcoal/65 a11y-muted">
        {onlyImmediateStock
          ? 'Mostrando solo productos disponibles hoy en el showroom.'
          : 'Incluye stock inmediato y productos por pedido de ciclo.'}
      </p>
    </div>
  );
}

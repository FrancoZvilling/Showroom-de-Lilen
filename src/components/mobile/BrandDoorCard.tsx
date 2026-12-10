import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackEvent } from '@/services/analyticsService';
import type { Brand, Cycle } from '@/types';

interface BrandDoorCardProps {
  brand: Brand;
  activeCycle?: Cycle | null;
  productCount?: number;
  immediateCount?: number;
  onlyImmediateStock?: boolean;
}

export function BrandDoorCard({
  brand,
  activeCycle,
  productCount,
  immediateCount,
  onlyImmediateStock = false,
}: BrandDoorCardProps) {
  const handleBrandClick = () => {
    void trackEvent({
      event_type: 'view_brand',
      brand_id: brand.id,
      metadata: { brand_slug: brand.slug, source: 'brand_door' },
    });
  };

  const countToShow = onlyImmediateStock ? immediateCount : productCount;

  return (
    <article className="overflow-hidden rounded-2xl border border-sand-deep bg-pure shadow-boutique transition-transform active:scale-[0.99] a11y-surface">
      {/* Vidriera / estantería visual responsive */}
      <Link
        to={`/marca/${brand.slug}`}
        onClick={handleBrandClick}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-sand/40"
      >
        <img
          src={brand.showroom_image_url}
          alt={`Vidriera de ${brand.name}`}
          loading="lazy"
          className="h-full w-full object-cover"
        />

        {/* Badges superiores sin superponerse con el CTA */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          {activeCycle ? (
            <span className="rounded-full bg-pure/92 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-charcoal shadow-sm backdrop-blur-xs">
              {activeCycle.name}
            </span>
          ) : (
            <span />
          )}

          {typeof immediateCount === 'number' && immediateCount > 0 && (
            <span className="rounded-full bg-sage/92 px-2.5 py-1 text-[10px] font-semibold text-pure shadow-sm">
              {immediateCount} en stock hoy
            </span>
          )}
        </div>
      </Link>

      {/* Pie boutique con información y botón píldora */}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: brand.accent_color }}
            />
            <h3 className="truncate font-serif text-xl font-semibold text-charcoal">
              {brand.name}
            </h3>
          </div>
          <p className="mt-0.5 truncate text-xs text-charcoal/70 a11y-muted">
            {brand.tagline}
            {typeof countToShow === 'number' ? ` · ${countToShow} prod.` : ''}
          </p>
        </div>

        <Link
          to={`/marca/${brand.slug}`}
          onClick={handleBrandClick}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose px-3.5 py-2 text-xs font-semibold text-pure hover:bg-rose-hover transition-colors a11y-cta"
        >
          <span>Ver {brand.name}</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}

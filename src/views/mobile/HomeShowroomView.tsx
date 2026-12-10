import { useMemo, useState } from 'react';
import { ChevronRight, Gift, RefreshCw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AvailabilitySwitch } from '@/components/mobile/AvailabilitySwitch';
import { CycleCountdownBanner } from '@/components/mobile/CycleCountdownBanner';
import { ProductCard } from '@/components/mobile/ProductCard';
import { ProductDetailBottomSheet } from '@/components/mobile/ProductDetailBottomSheet';
import { ShowroomPanorama } from '@/components/mobile/ShowroomPanorama';
import {
  useActiveCycles,
  useBrands,
  useProducts,
} from '@/hooks/useCatalogData';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import type { ProductWithDetails } from '@/types';
import { hasImmediateStock } from '@/utils/productHelpers';

const NEED_CHIPS = [
  { label: 'Perfumería', to: '/catalogo?categoria=perfumeria' },
  { label: 'Skincare', to: '/catalogo?categoria=skincare' },
  { label: 'Maquillaje', to: '/catalogo?categoria=maquillaje' },
  { label: 'Cuerpo', to: '/catalogo?categoria=cuerpo' },
  { label: 'Regalos', to: '/catalogo?categoria=regalos' },
  { label: 'Ofertas', to: '/catalogo?ofertas=1', isHighlight: true },
];

export function HomeShowroomView() {
  const [selectedProduct, setSelectedProduct] = useState<ProductWithDetails | null>(
    null,
  );
  const onlyImmediateStock = usePreferencesStore((state) => state.onlyImmediateStock);

  const brandsQuery = useBrands();
  const cyclesQuery = useActiveCycles();
  const { settings } = useStoreSettings();
  const allProductsQuery = useProducts({});
  const promoProductsQuery = useProducts({
    onlyCyclePromos: true,
    onlyImmediateStock,
  });

  const cycleByBrandId = useMemo(
    () => new Map(cyclesQuery.data.map((cycle) => [cycle.brand_id, cycle])),
    [cyclesQuery.data],
  );

  const productStats = useMemo(() => {
    const byBrand = new Map<string, { total: number; immediate: number }>();
    let totalImmediate = 0;

    for (const product of allProductsQuery.data) {
      const current = byBrand.get(product.brand_id) ?? { total: 0, immediate: 0 };
      current.total += 1;
      if (hasImmediateStock(product)) {
        current.immediate += 1;
        totalImmediate += 1;
      }
      byBrand.set(product.brand_id, current);
    }

    return {
      byBrand,
      totalImmediate,
      totalAll: allProductsQuery.data.length,
    };
  }, [allProductsQuery.data]);

  const featuredPromos = promoProductsQuery.data.slice(0, 4);

  return (
    <div className="space-y-5">
      {/* 1. Banner compacto Cierre de Ciclo */}
      <CycleCountdownBanner
        cycles={cyclesQuery.data}
        loading={cyclesQuery.loading}
        error={cyclesQuery.error}
      />

      {/* 2. Switch global Entrega Inmediata vs Todo el catálogo */}
      <AvailabilitySwitch
        immediateCount={allProductsQuery.loading ? undefined : productStats.totalImmediate}
        totalCount={allProductsQuery.loading ? undefined : productStats.totalAll}
      />

      {/* 3. Chips horizontales transversales por necesidad */}
      <section aria-label="Explorar por necesidad">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {NEED_CHIPS.map((chip) => (
            <Link
              key={chip.to}
              to={chip.to}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                chip.isHighlight
                  ? 'bg-rose text-pure hover:bg-rose-hover a11y-cta'
                  : 'border border-sand-deep bg-pure text-charcoal hover:bg-sand/60 a11y-surface'
              }`}
            >
              {chip.label}
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Puertas / Vidrieras por Marca */}
      <section aria-labelledby="showroom-brands-heading" className="space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
              Recorré nuestras vitrinas
            </p>
            <h1
              id="showroom-brands-heading"
              className="font-serif text-2xl font-semibold text-charcoal"
            >
              Puertas del Showroom
            </h1>
          </div>
          <Link
            to="/marcas"
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-rose hover:text-rose-hover"
          >
            <span>Ver todas</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {brandsQuery.loading && (
          <div
            aria-busy="true"
            className="h-[320px] w-full animate-pulse rounded-3xl bg-sand/70"
          />
        )}

        {brandsQuery.error && (
          <div className="rounded-2xl border border-rose/40 bg-pure p-5 text-center">
            <p className="text-sm font-medium text-charcoal">{brandsQuery.error}</p>
            <button
              type="button"
              onClick={brandsQuery.reload}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-rose px-4 py-2 text-xs font-semibold text-pure a11y-cta"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reintentar</span>
            </button>
          </div>
        )}

        {!brandsQuery.loading && !brandsQuery.error && brandsQuery.data.length === 0 && (
          <div className="rounded-2xl border border-sand-deep bg-pure p-6 text-center">
            <p className="text-sm text-charcoal/75 a11y-muted">
              Aún no hay marcas activas publicadas en el showroom.
            </p>
          </div>
        )}

        {!brandsQuery.loading && !brandsQuery.error && brandsQuery.data.length > 0 && (
          <ShowroomPanorama
            brands={brandsQuery.data}
            cycleByBrandId={cycleByBrandId}
            statsByBrandId={productStats.byBrand}
            onlyImmediateStock={onlyImmediateStock}
            panoramaImageUrl={settings?.panorama_image_url}
          />
        )}
      </section>

      {/* 5. Experiencias Boutique (Quiz + Combos) */}
      <section aria-label="Herramientas de asesoramiento" className="grid grid-cols-2 gap-3">
        <Link
          to="/asesor"
          className="flex flex-col justify-between rounded-2xl border border-sand-deep bg-gradient-to-br from-pure to-sand/65 p-4 shadow-boutique transition-transform active:scale-[0.98] a11y-surface"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/15 text-gold">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="mt-3">
            <h2 className="font-serif text-lg font-semibold leading-tight text-charcoal">
              Asesor Virtual
            </h2>
            <p className="mt-1 text-[11px] leading-snug text-charcoal/70 a11y-muted">
              Quiz en 3 pasos para encontrar tu aroma o rutina ideal.
            </p>
          </div>
        </Link>

        <Link
          to="/combos"
          className="flex flex-col justify-between rounded-2xl border border-sand-deep bg-gradient-to-br from-pure to-rose/15 p-4 shadow-boutique transition-transform active:scale-[0.98] a11y-surface"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose/15 text-rose">
            <Gift className="h-4 w-4" />
          </span>
          <div className="mt-3">
            <h2 className="font-serif text-lg font-semibold leading-tight text-charcoal">
              Armá tu Regalo
            </h2>
            <p className="mt-1 text-[11px] leading-snug text-charcoal/70 a11y-muted">
              Combiná productos + presentación con ahorro en vivo.
            </p>
          </div>
        </Link>
      </section>

      {/* 6. Destacados en Oferta de Ciclo */}
      <section aria-labelledby="cycle-promos-heading" className="space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rose">
              Oportunidades vigentes
            </p>
            <h2
              id="cycle-promos-heading"
              className="font-serif text-2xl font-semibold text-charcoal"
            >
              Destacados del Ciclo
            </h2>
          </div>
          <Link
            to="/catalogo?ofertas=1"
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-rose hover:text-rose-hover"
          >
            <span>Ver ofertas</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {promoProductsQuery.loading && (
          <div className="grid grid-cols-2 gap-3" aria-busy="true">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl bg-sand/70"
              />
            ))}
          </div>
        )}

        {promoProductsQuery.error && (
          <div className="rounded-2xl border border-rose/40 bg-pure p-4 text-center text-xs text-charcoal">
            {promoProductsQuery.error}
          </div>
        )}

        {!promoProductsQuery.loading &&
          !promoProductsQuery.error &&
          featuredPromos.length === 0 && (
            <div className="rounded-2xl border border-sand-deep bg-pure p-5 text-center">
              <p className="text-xs text-charcoal/75 a11y-muted">
                No hay ofertas de ciclo con entrega inmediata en este momento.
              </p>
            </div>
          )}

        {!promoProductsQuery.loading &&
          !promoProductsQuery.error &&
          featuredPromos.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {featuredPromos.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelectProduct={setSelectedProduct}
                />
              ))}
            </div>
          )}
      </section>

      <ProductDetailBottomSheet
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        source="home_featured"
      />
    </div>
  );
}

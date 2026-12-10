import { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { AvailabilitySwitch } from '@/components/mobile/AvailabilitySwitch';
import { BrandDoorCard } from '@/components/mobile/BrandDoorCard';
import {
  useActiveCycles,
  useBrands,
  useProducts,
} from '@/hooks/useCatalogData';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import { hasImmediateStock } from '@/utils/productHelpers';

export function BrandsDirectoryView() {
  const onlyImmediateStock = usePreferencesStore((state) => state.onlyImmediateStock);

  const brandsQuery = useBrands();
  const cyclesQuery = useActiveCycles();
  const productsQuery = useProducts({});

  const cycleByBrandId = useMemo(
    () => new Map(cyclesQuery.data.map((cycle) => [cycle.brand_id, cycle])),
    [cyclesQuery.data],
  );

  const countsByBrand = useMemo(() => {
    const map = new Map<string, { total: number; immediate: number }>();
    let immediateTotal = 0;

    for (const product of productsQuery.data) {
      const current = map.get(product.brand_id) ?? { total: 0, immediate: 0 };
      current.total += 1;
      if (hasImmediateStock(product)) {
        current.immediate += 1;
        immediateTotal += 1;
      }
      map.set(product.brand_id, current);
    }

    return {
      map,
      immediateTotal,
      allTotal: productsQuery.data.length,
    };
  }, [productsQuery.data]);

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
          Showroom Multimarca
        </p>
        <h1 className="font-serif text-3xl font-semibold text-charcoal">
          Nuestras Marcas
        </h1>
        <p className="mt-1 text-sm text-charcoal/70 a11y-muted">
          Elegí una puerta para recorrer su revista interactiva y promociones de ciclo.
        </p>
      </header>

      <AvailabilitySwitch
        immediateCount={productsQuery.loading ? undefined : countsByBrand.immediateTotal}
        totalCount={productsQuery.loading ? undefined : countsByBrand.allTotal}
      />

      {brandsQuery.loading && (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-56 animate-pulse rounded-2xl bg-sand/70" />
          ))}
        </div>
      )}

      {brandsQuery.error && (
        <div className="rounded-2xl border border-rose/40 bg-pure p-5 text-center">
          <p className="text-sm text-charcoal">{brandsQuery.error}</p>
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
            No hay marcas disponibles en este momento.
          </p>
        </div>
      )}

      {!brandsQuery.loading && !brandsQuery.error && brandsQuery.data.length > 0 && (
        <div className="space-y-3.5">
          {brandsQuery.data.map((brand) => {
            const counts = countsByBrand.map.get(brand.id);
            return (
              <BrandDoorCard
                key={brand.id}
                brand={brand}
                activeCycle={cycleByBrandId.get(brand.id) ?? null}
                productCount={counts?.total}
                immediateCount={counts?.immediate}
                onlyImmediateStock={onlyImmediateStock}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

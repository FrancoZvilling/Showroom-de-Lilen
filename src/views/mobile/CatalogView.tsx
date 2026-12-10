import { useState } from 'react';
import { RefreshCw, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { AvailabilitySwitch } from '@/components/mobile/AvailabilitySwitch';
import { ProductCard } from '@/components/mobile/ProductCard';
import { ProductDetailBottomSheet } from '@/components/mobile/ProductDetailBottomSheet';
import { useBrands, useProducts } from '@/hooks/useCatalogData';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import type { ProductCategory, ProductWithDetails } from '@/types';

const VALID_CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: 'perfumeria', label: 'Perfumería' },
  { value: 'skincare', label: 'Skincare' },
  { value: 'maquillaje', label: 'Maquillaje' },
  { value: 'cuerpo', label: 'Cuerpo' },
  { value: 'regalos', label: 'Regalos' },
];

function parseCategory(raw: string | null): ProductCategory | undefined {
  if (!raw) return undefined;
  return VALID_CATEGORIES.find((item) => item.value === raw)?.value;
}

export function CatalogView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedProduct, setSelectedProduct] = useState<ProductWithDetails | null>(
    null,
  );
  const onlyImmediateStock = usePreferencesStore((state) => state.onlyImmediateStock);
  const setOnlyImmediateStock = usePreferencesStore(
    (state) => state.setOnlyImmediateStock,
  );

  const searchQuery = searchParams.get('q') ?? '';
  const category = parseCategory(searchParams.get('categoria'));
  const brandSlug = searchParams.get('marca') ?? undefined;
  const onlyCyclePromos = searchParams.get('ofertas') === '1';

  const brandsQuery = useBrands();
  const productsQuery = useProducts({
    searchQuery: searchQuery || undefined,
    category,
    brandSlug,
    onlyCyclePromos: onlyCyclePromos || undefined,
    onlyImmediateStock,
  });

  const activeBrand = brandSlug
    ? brandsQuery.data.find((brand) => brand.slug === brandSlug)
    : undefined;

  const hasActiveFilters = Boolean(
    searchQuery || category || brandSlug || onlyCyclePromos,
  );

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const pageTitle = (() => {
    if (searchQuery) return `Resultados para “${searchQuery}”`;
    if (activeBrand && onlyCyclePromos) return `Ofertas · ${activeBrand.name}`;
    if (activeBrand) return activeBrand.name;
    if (onlyCyclePromos) return 'Ofertas de Ciclo';
    if (category) {
      return (
        VALID_CATEGORIES.find((item) => item.value === category)?.label ?? 'Catálogo'
      );
    }
    return 'Todo el Catálogo';
  })();

  return (
    <div className="space-y-4">
      <header className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
            Exploración Transversal
          </p>
          <h1 className="font-serif text-3xl font-semibold leading-tight text-charcoal">
            {pageTitle}
          </h1>
          {!productsQuery.loading && !productsQuery.error && (
            <p className="mt-0.5 text-xs text-charcoal/70 a11y-muted">
              {productsQuery.data.length}{' '}
              {productsQuery.data.length === 1
                ? 'producto encontrado'
                : 'productos encontrados'}
            </p>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-full border border-sand-deep bg-pure px-3 py-1.5 text-[11px] font-semibold text-charcoal hover:bg-sand/60 a11y-surface"
          >
            <X className="h-3 w-3" />
            <span>Limpiar</span>
          </button>
        )}
      </header>

      <AvailabilitySwitch />

      {/* Chips rápidos de categoría y ofertas */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => updateParam('ofertas', onlyCyclePromos ? null : '1')}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            onlyCyclePromos
              ? 'bg-rose text-pure a11y-cta'
              : 'border border-sand-deep bg-pure text-charcoal hover:bg-sand/50 a11y-surface'
          }`}
        >
          % Ofertas
        </button>

        {VALID_CATEGORIES.map((item) => {
          const isSelected = category === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() =>
                updateParam('categoria', isSelected ? null : item.value)
              }
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                isSelected
                  ? 'bg-charcoal text-pure'
                  : 'border border-sand-deep bg-pure text-charcoal hover:bg-sand/50 a11y-surface'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Filtro activo de marca si vino desde Cierre de Ciclo */}
      {activeBrand && (
        <div className="flex items-center justify-between rounded-xl border border-sand-deep bg-sand/45 px-3.5 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-charcoal">
            <SlidersHorizontal className="h-3.5 w-3.5 text-gold" />
            Marca filtrada: <strong>{activeBrand.name}</strong>
          </span>
          <button
            type="button"
            onClick={() => updateParam('marca', null)}
            className="font-semibold text-rose hover:underline"
          >
            Quitar
          </button>
        </div>
      )}

      {/* Estado Loading */}
      {productsQuery.loading && (
        <div className="grid grid-cols-2 gap-3" aria-busy="true">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-64 animate-pulse rounded-2xl bg-sand/70" />
          ))}
        </div>
      )}

      {/* Estado Error */}
      {productsQuery.error && (
        <div className="rounded-2xl border border-rose/40 bg-pure p-6 text-center">
          <p className="text-sm font-medium text-charcoal">{productsQuery.error}</p>
          <button
            type="button"
            onClick={productsQuery.reload}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-rose px-4 py-2 text-xs font-semibold text-pure a11y-cta"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reintentar</span>
          </button>
        </div>
      )}

      {/* Estado Empty */}
      {!productsQuery.loading &&
        !productsQuery.error &&
        productsQuery.data.length === 0 && (
          <div className="rounded-2xl border border-sand-deep bg-pure px-5 py-8 text-center shadow-boutique a11y-surface">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sand/70 text-gold">
              <SearchX className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-serif text-xl font-semibold text-charcoal">
              No encontramos coincidencias
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-charcoal/70 a11y-muted">
              {onlyImmediateStock
                ? 'Probá desactivar "Entrega Inmediata" para ver también productos disponibles por pedido.'
                : 'Probá con otra palabra clave o limpiá los filtros activos.'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {onlyImmediateStock && (
                <button
                  type="button"
                  onClick={() => setOnlyImmediateStock(false)}
                  className="rounded-full bg-sage px-4 py-2 text-xs font-semibold text-pure"
                >
                  Ver todo el catálogo
                </button>
              )}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-full bg-rose px-4 py-2 text-xs font-semibold text-pure a11y-cta"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>
        )}

      {/* Grilla de resultados */}
      {!productsQuery.loading &&
        !productsQuery.error &&
        productsQuery.data.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {productsQuery.data.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={setSelectedProduct}
              />
            ))}
          </div>
        )}

      <ProductDetailBottomSheet
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        source="catalog_grid"
      />
    </div>
  );
}

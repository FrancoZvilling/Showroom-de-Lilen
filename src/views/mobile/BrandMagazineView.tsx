import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AvailabilitySwitch } from '@/components/mobile/AvailabilitySwitch';
import { ProductCard } from '@/components/mobile/ProductCard';
import { ProductDetailBottomSheet } from '@/components/mobile/ProductDetailBottomSheet';
import { useBrandMagazine } from '@/hooks/useBrandMagazine';
import { useCountdown } from '@/hooks/useCatalogData';
import { trackEvent } from '@/services/analyticsService';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import type { ProductWithDetails } from '@/types';

export function BrandMagazineView() {
  const { slug } = useParams<{ slug: string }>();
  const onlyImmediateStock = usePreferencesStore((state) => state.onlyImmediateStock);
  const setOnlyImmediateStock = usePreferencesStore(
    (state) => state.setOnlyImmediateStock,
  );

  const magazine = useBrandMagazine(slug, onlyImmediateStock);
  const countdown = useCountdown(magazine.cycle?.ends_at ?? null);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<ProductWithDetails | null>(
    null,
  );

  // Registrar apertura de marca
  useEffect(() => {
    if (!magazine.brand) return;
    void trackEvent({
      event_type: 'view_brand',
      brand_id: magazine.brand.id,
      metadata: { brand_slug: magazine.brand.slug, source: 'brand_magazine' },
    });
  }, [magazine.brand]);

  // Reiniciar índice si cambia la marca o la cantidad de páginas disminuye
  useEffect(() => {
    setCurrentPage(0);
    if (scrollerRef.current) {
      scrollerRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [slug, onlyImmediateStock]);

  const goToPage = (index: number) => {
    const clamped = Math.max(0, Math.min(index, magazine.pages.length - 1));
    setCurrentPage(clamped);
    const el = scrollerRef.current;
    if (el) {
      el.scrollTo({
        left: clamped * el.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleHorizontalScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIndex = Math.round(el.scrollLeft / el.clientWidth);
    if (nextIndex !== currentPage && nextIndex >= 0 && nextIndex < magazine.pages.length) {
      setCurrentPage(nextIndex);
    }
  };

  if (magazine.loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-10 w-44 animate-pulse rounded-full bg-sand/70" />
        <div className="h-10 w-full animate-pulse rounded-full bg-sand/70" />
        <div className="h-[460px] w-full animate-pulse rounded-3xl bg-sand/70" />
      </div>
    );
  }

  if (magazine.error) {
    return (
      <div className="rounded-2xl border border-rose/40 bg-pure p-6 text-center">
        <p className="text-sm font-medium text-charcoal">{magazine.error}</p>
        <button
          type="button"
          onClick={magazine.reload}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-rose px-4 py-2 text-xs font-semibold text-pure a11y-cta"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Reintentar</span>
        </button>
      </div>
    );
  }

  if (magazine.notFound || !magazine.brand) {
    return (
      <div className="rounded-2xl border border-sand-deep bg-pure p-6 text-center shadow-boutique">
        <h1 className="font-serif text-2xl font-semibold text-charcoal">
          Marca no encontrada
        </h1>
        <p className="mt-2 text-sm text-charcoal/70 a11y-muted">
          Esta puerta del showroom no está disponible actualmente.
        </p>
        <Link
          to="/marcas"
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-rose px-5 py-2.5 text-xs font-semibold text-pure a11y-cta"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Volver a Marcas</span>
        </Link>
      </div>
    );
  }

  const { brand, cycle, pages } = magazine;
  const safePageIndex = Math.min(currentPage, Math.max(0, pages.length - 1));

  return (
    <div className="space-y-3.5">
      {/* Cabecera editorial */}
      <header className="flex items-center justify-between gap-2">
        <Link
          to="/marcas"
          className="inline-flex items-center gap-1.5 rounded-full border border-sand-deep bg-pure px-3 py-1.5 text-xs font-semibold text-charcoal hover:bg-sand/50 a11y-surface"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Marcas</span>
        </Link>

        {cycle && !countdown.isExpired && (
          <span className="inline-flex items-center gap-1 rounded-full bg-sand/75 px-3 py-1 text-[11px] font-semibold text-charcoal">
            <Clock className="h-3 w-3 text-gold" />
            <span>
              {cycle.name} · cierra en {countdown.days}d {countdown.hours}h
            </span>
          </span>
        )}
      </header>

      {/* Switch de disponibilidad */}
      <AvailabilitySwitch />

      {/* Barra de saltos rápidos por página temática */}
      <nav
        aria-label={`Índice de la revista de ${brand.name}`}
        className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
      >
        {pages.map((page, index) => {
          const isActive = index === safePageIndex;
          return (
            <button
              key={page.id}
              type="button"
              onClick={() => goToPage(index)}
              aria-current={isActive ? 'page' : undefined}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-charcoal text-pure shadow-xs'
                  : 'border border-sand-deep bg-pure text-charcoal/80 hover:bg-sand/50 a11y-surface'
              }`}
            >
              {page.navLabel}
            </button>
          );
        })}
      </nav>

      {/* Controles de paginación e indicador */}
      <div className="flex items-center justify-between px-1">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
          <BookOpen className="h-3.5 w-3.5" />
          <span>
            Página {safePageIndex + 1} de {pages.length}
          </span>
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => goToPage(safePageIndex - 1)}
            disabled={safePageIndex === 0}
            aria-label="Página anterior"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-deep bg-pure text-charcoal disabled:opacity-35 hover:bg-sand/60"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => goToPage(safePageIndex + 1)}
            disabled={safePageIndex >= pages.length - 1}
            aria-label="Página siguiente"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-deep bg-pure text-charcoal disabled:opacity-35 hover:bg-sand/60"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Contenedor Revista con swipe horizontal */}
      <div
        ref={scrollerRef}
        onScroll={handleHorizontalScroll}
        className="flex w-full overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
      >
        {pages.map((page, pageIndex) => (
          <section
            key={page.id}
            aria-label={`Página ${pageIndex + 1}: ${page.title}`}
            className="w-full shrink-0 snap-center px-0.5"
          >
            {page.type === 'cover' ? (
              <div className="overflow-hidden rounded-3xl border border-sand-deep bg-pure shadow-boutique a11y-surface">
                <div className="relative aspect-[16/10] w-full bg-sand/40">
                  <img
                    src={brand.showroom_image_url}
                    alt={`Portada revista ${brand.name}`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/55 to-transparent px-5 pt-10 pb-4">
                    <span className="inline-block rounded-full bg-pure/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gold">
                      {page.eyebrow}
                    </span>
                  </div>
                </div>

                <div className="p-5 text-center">
                  <h1 className="font-serif text-4xl font-semibold text-charcoal">
                    {brand.name}
                  </h1>
                  <p className="mt-1.5 text-sm text-charcoal/75 a11y-muted">
                    {brand.tagline}
                  </p>

                  {/* Métricas de esta edición */}
                  <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-ivory p-3 border border-sand">
                    <div>
                      <p className="font-serif text-xl font-bold text-charcoal">
                        {magazine.products.length}
                      </p>
                      <p className="text-[11px] text-charcoal/65 a11y-muted">
                        Elegidos
                      </p>
                    </div>
                    <div className="border-x border-sand">
                      <p className="font-serif text-xl font-bold text-rose">
                        {magazine.promoCount}
                      </p>
                      <p className="text-[11px] text-charcoal/65 a11y-muted">
                        En oferta
                      </p>
                    </div>
                    <div>
                      <p className="font-serif text-xl font-bold text-sage a11y-price">
                        {magazine.immediateCount}
                      </p>
                      <p className="text-[11px] text-charcoal/65 a11y-muted">
                        Stock hoy
                      </p>
                    </div>
                  </div>

                  {pages.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => goToPage(1)}
                      className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-rose py-3 text-sm font-semibold text-pure hover:bg-rose-hover transition-colors a11y-cta"
                    >
                      <span>Empezar a hojear</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <div className="mt-5 rounded-2xl border border-sand bg-ivory p-4">
                      <p className="text-xs text-charcoal/75 a11y-muted">
                        Esta marca no tiene productos con entrega inmediata ahora.
                      </p>
                      {onlyImmediateStock && (
                        <button
                          type="button"
                          onClick={() => setOnlyImmediateStock(false)}
                          className="mt-3 rounded-full bg-sage px-4 py-2 text-xs font-semibold text-pure"
                        >
                          Ver catálogo completo de {brand.name}
                        </button>
                      )}
                    </div>
                  )}

                  <p className="mt-3 text-[11px] text-charcoal/55 a11y-muted">
                    Deslizá hacia la izquierda o tocá las pestañas para pasar de página.
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-sand-deep bg-pure p-4 shadow-boutique space-y-4 a11y-surface">
                <div className="border-b border-sand pb-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                    {page.eyebrow}
                  </p>
                  <h2 className="mt-0.5 font-serif text-2xl font-semibold text-charcoal">
                    {page.title}
                  </h2>
                  <p className="mt-1 text-xs text-charcoal/70 a11y-muted">
                    {page.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {page.products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelectProduct={setSelectedProduct}
                    />
                  ))}
                </div>

                <p className="pt-1 text-center text-[11px] text-charcoal/60 a11y-muted">
                  Tocá cualquier producto para ver su Tarjeta Sensorial y variantes.
                </p>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Indicador de puntos */}
      {pages.length > 1 && (
        <div
          aria-hidden="true"
          className="flex items-center justify-center gap-1.5 pt-1"
        >
          {pages.map((page, index) => (
            <span
              key={page.id}
              className={`h-1.5 rounded-full transition-all ${
                index === safePageIndex ? 'w-5 bg-rose' : 'w-1.5 bg-sand-deep'
              }`}
            />
          ))}
        </div>
      )}

      {/* Bottom Sheet de Producto con Tarjeta Sensorial y Variantes */}
      <ProductDetailBottomSheet
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        source={`brand_magazine:${brand.slug}`}
      />
    </div>
  );
}

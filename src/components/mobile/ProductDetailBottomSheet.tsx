import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { SensoryCardBlock } from '@/components/mobile/SensoryCardBlock';
import { trackEvent } from '@/services/analyticsService';
import { useCartStore } from '@/store/useCartStore';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import type { ProductWithDetails } from '@/types';
import {
  formatArsPrice,
  getActiveVariants,
  getDefaultVariant,
  getDiscountPercentage,
  getVariantImageUrl,
  hasMultipleVariants,
} from '@/utils/productHelpers';

interface ProductDetailBottomSheetProps {
  product: ProductWithDetails | null;
  onClose: () => void;
  source?: string;
}

export function ProductDetailBottomSheet({
  product,
  onClose,
  source = 'bottom_sheet',
}: ProductDetailBottomSheetProps) {
  const onlyImmediateStock = usePreferencesStore((state) => state.onlyImmediateStock);
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  // Reiniciar estado cuando cambia el producto abierto
  useEffect(() => {
    if (!product) {
      setSelectedVariantId(null);
      setQuantity(1);
      setJustAdded(false);
      return;
    }
    const defaultVariant = getDefaultVariant(product, onlyImmediateStock);
    setSelectedVariantId(defaultVariant.id);
    setQuantity(1);
    setJustAdded(false);
  }, [product, onlyImmediateStock]);

  // Asegurar que el sheet siempre abra scrolleado arriba mostrando la foto completa
  useLayoutEffect(() => {
    if (!product) return;
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [product]);

  // Bloquear scroll del fondo mientras el Bottom Sheet está abierto
  useEffect(() => {
    if (!product || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [product]);

  // Cerrar con tecla Escape
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const variants = getActiveVariants(product);
  const selectedVariant =
    variants.find((variant) => variant.id === selectedVariantId) ??
    getDefaultVariant(product, onlyImmediateStock);

  const multipleVariants = hasMultipleVariants(product);
  const usesColorSwatches = variants.some((variant) => Boolean(variant.color_hex));
  const discountPct = getDiscountPercentage(
    selectedVariant.price,
    selectedVariant.compare_at_price,
  );
  const isImmediate = selectedVariant.immediate_stock > 0;
  const totalPrice = selectedVariant.price * quantity;

  const handleAddToCart = () => {
    addItem(product, selectedVariant, quantity);
    void trackEvent({
      event_type: 'add_to_cart',
      brand_id: product.brand.id,
      product_id: product.id,
      metadata: {
        variant_id: selectedVariant.id,
        quantity,
        source,
      },
    });
    setJustAdded(true);
  };

  const handleGoToCart = () => {
    onClose();
    openCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${product.name}`}
    >
      {/* Backdrop difuminado */}
      <button
        type="button"
        aria-label="Cerrar detalle de producto"
        onClick={onClose}
        className="fixed inset-0 bg-charcoal/45 backdrop-blur-[2px]"
      />

      {/* Contenedor Bottom Sheet anclado al borde inferior dentro del marco 430px */}
      <div className="fixed inset-x-0 bottom-0 z-10 mx-auto flex max-h-[90dvh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-3xl border-t border-sand-deep bg-pure shadow-boutique-lg">
        {/* Handle visual superior + botón cerrar */}
        <div className="flex shrink-0 items-center justify-between border-b border-sand px-4 py-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: product.brand.accent_color }}
            />
            <span className="text-xs font-semibold text-charcoal">
              {product.brand.name}
            </span>
          </div>

          <span
            aria-hidden="true"
            className="h-1 w-10 rounded-full bg-sand-deep"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-sand/70 text-charcoal hover:bg-sand transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Contenido scrollable suave sin barra nativa visible */}
        <div
          ref={scrollBodyRef}
          className="flex-1 overflow-y-auto overscroll-contain scroll-smooth no-scrollbar px-4 py-4 space-y-4"
        >
          {/* Imagen + badges */}
          <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-sand bg-ivory">
            <img
              src={getVariantImageUrl(product, selectedVariant)}
              alt={`${product.name} — ${selectedVariant.label}`}
              className="h-full w-full object-contain"
            />
            {discountPct !== null && (
              <span className="absolute top-3 right-3 rounded-full bg-rose px-2.5 py-1 text-xs font-bold text-pure shadow-xs a11y-cta">
                -{discountPct}% OFF
              </span>
            )}
            <span
              className={`absolute bottom-3 left-3 rounded-full px-3 py-1 text-[11px] font-semibold shadow-xs ${
                isImmediate
                  ? 'bg-sage text-pure'
                  : 'bg-sand text-charcoal'
              }`}
            >
              {isImmediate
                ? `Entrega Inmediata (${selectedVariant.immediate_stock} disp.)`
                : 'Disponible por pedido de ciclo'}
            </span>
          </div>

          {/* Título y descripción */}
          <div>
            <h2 className="font-serif text-2xl font-semibold leading-tight text-charcoal">
              {product.name}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoal/75 a11y-muted">
              {product.short_description}
            </p>
          </div>

          {/* Selector de variantes (solo si tiene más de 1 variante activa) */}
          {multipleVariants && (
            <section
              aria-label="Selector de variante"
              className="rounded-2xl border border-sand-deep bg-ivory/70 p-3.5 a11y-surface"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-charcoal">
                  {usesColorSwatches ? 'Elegí el tono / color' : 'Elegí el tamaño'}
                </span>
                <span className="font-semibold text-gold">
                  {selectedVariant.label}
                </span>
              </div>

              {usesColorSwatches ? (
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  {variants.map((variant) => {
                    const isSelected = variant.id === selectedVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setJustAdded(false);
                        }}
                        aria-pressed={isSelected}
                        aria-label={`Tono ${variant.label}${
                          variant.immediate_stock > 0
                            ? ' (Entrega inmediata)'
                            : ' (Por pedido)'
                        }`}
                        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                          isSelected
                            ? 'border-charcoal bg-pure text-charcoal ring-2 ring-gold/50'
                            : 'border-sand-deep bg-pure/70 text-charcoal/80 hover:bg-pure'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 rounded-full border border-charcoal/20"
                          style={{
                            backgroundColor: variant.color_hex ?? '#EAE2D9',
                          }}
                        />
                        <span>{variant.label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {variants.map((variant) => {
                    const isSelected = variant.id === selectedVariant.id;
                    const variantInStock = variant.immediate_stock > 0;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setJustAdded(false);
                        }}
                        aria-pressed={isSelected}
                        className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                          isSelected
                            ? 'border-charcoal bg-charcoal text-pure'
                            : 'border-sand-deep bg-pure text-charcoal hover:bg-sand/50'
                        }`}
                      >
                        <span>{variant.label}</span>
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${
                            variantInStock ? 'bg-sage' : 'bg-sand-deep'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Bloque sensorial adaptado a la categoría */}
          {product.sensory_profile && (
            <SensoryCardBlock
              profile={product.sensory_profile}
              category={product.category}
            />
          )}
        </div>

        {/* Footer fijo con precio, badge % OFF, cantidad y CTA */}
        <div className="shrink-0 border-t border-sand bg-ivory px-4 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3">
            <div>
              {selectedVariant.compare_at_price &&
                selectedVariant.compare_at_price > selectedVariant.price && (
                  <p className="text-xs text-charcoal/50 line-through a11y-muted">
                    {formatArsPrice(selectedVariant.compare_at_price * quantity)}
                  </p>
                )}
              <div className="flex items-center gap-2">
                <p className="text-xl font-bold text-sage a11y-price">
                  {formatArsPrice(totalPrice)}
                </p>
                {discountPct !== null && (
                  <span className="rounded-full bg-rose px-2 py-0.5 text-[11px] font-bold text-pure a11y-cta">
                    {discountPct}% OFF
                  </span>
                )}
              </div>
            </div>

            {/* Selector - 1 + */}
            <div className="flex items-center gap-1 rounded-full border border-sand-deep bg-pure p-1">
              <button
                type="button"
                onClick={() => {
                  setQuantity((q) => Math.max(1, q - 1));
                  setJustAdded(false);
                }}
                aria-label="Restar una unidad"
                className="flex h-8 w-8 items-center justify-center rounded-full text-charcoal hover:bg-sand/60"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-6 text-center text-sm font-semibold text-charcoal">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuantity((q) => q + 1);
                  setJustAdded(false);
                }}
                aria-label="Sumar una unidad"
                className="flex h-8 w-8 items-center justify-center rounded-full text-charcoal hover:bg-sand/60"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {justAdded ? (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex items-center justify-center gap-1.5 rounded-full border border-sage bg-pure py-2.5 text-xs font-semibold text-sage"
              >
                <Check className="h-4 w-4" />
                <span>Seguir hojeando</span>
              </button>
              <button
                type="button"
                onClick={handleGoToCart}
                className="flex items-center justify-center gap-1.5 rounded-full bg-rose py-2.5 text-xs font-semibold text-pure hover:bg-rose-hover a11y-cta"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Ver mi carrito</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-rose py-3 text-sm font-semibold text-pure hover:bg-rose-hover transition-colors a11y-cta"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Agregar al carrito</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

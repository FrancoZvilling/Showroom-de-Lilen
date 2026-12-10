import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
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

interface ProductCardProps {
  product: ProductWithDetails;
  onSelectProduct?: (product: ProductWithDetails) => void;
}

export function ProductCard({ product, onSelectProduct }: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const onlyImmediateStock = usePreferencesStore((state) => state.onlyImmediateStock);
  const addItem = useCartStore((state) => state.addItem);

  const variants = getActiveVariants(product);
  const defaultVariant = getDefaultVariant(product, onlyImmediateStock);
  const discountPct = getDiscountPercentage(
    defaultVariant.price,
    defaultVariant.compare_at_price,
  );
  const isImmediate = defaultVariant.immediate_stock > 0;
  const multipleVariants = hasMultipleVariants(product);
  const swatchVariants = variants.filter((variant) => Boolean(variant.color_hex));

  const handleQuickAdd = () => {
    addItem(product, defaultVariant, 1);
    void trackEvent({
      event_type: 'add_to_cart',
      brand_id: product.brand.id,
      product_id: product.id,
      metadata: {
        variant_id: defaultVariant.id,
        source: 'product_card',
      },
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const handleCardOpen = () => {
    if (onSelectProduct) {
      onSelectProduct(product);
    }
  };

  const handlePrimaryAction = () => {
    if (multipleVariants && onSelectProduct) {
      onSelectProduct(product);
      return;
    }
    handleQuickAdd();
  };

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-sand-deep bg-pure shadow-boutique a11y-surface">
      {/* Imagen + badges */}
      <button
        type="button"
        onClick={handleCardOpen}
        disabled={!onSelectProduct}
        aria-label={`Ver detalle sensorial de ${product.name}`}
        className={`relative block aspect-[4/4.3] w-full overflow-hidden bg-ivory text-left ${
          onSelectProduct ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        <img
          src={getVariantImageUrl(product, defaultVariant)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />

        {/* Píldora de marca arriba izquierda */}
        <span className="absolute top-2 left-2 rounded-full bg-pure/92 px-2 py-0.5 text-[10px] font-semibold text-charcoal shadow-xs">
          {product.brand.name}
        </span>

        {/* Badge % OFF arriba derecha */}
        {discountPct !== null && (
          <span className="absolute top-2 right-2 rounded-full bg-rose px-2 py-0.5 text-[10px] font-bold text-pure shadow-xs a11y-cta">
            -{discountPct}%
          </span>
        )}

        {/* Estado stock abajo izquierda */}
        <span
          className={`absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-xs ${
            isImmediate
              ? 'bg-sage text-pure'
              : 'bg-sand/95 text-charcoal'
          }`}
        >
          {isImmediate ? 'Entrega Inmediata' : 'Por Pedido'}
        </span>
      </button>

      {/* Cuerpo de tarjeta */}
      <div className="flex flex-1 flex-col p-3">
        <button
          type="button"
          onClick={handleCardOpen}
          disabled={!onSelectProduct}
          className={`text-left ${onSelectProduct ? 'cursor-pointer' : 'cursor-default'}`}
        >
          <h3 className="line-clamp-2 font-serif text-[1.05rem] font-semibold leading-snug text-charcoal">
            {product.name}
          </h3>
        </button>

        {/* Indicador de variantes si tiene más de una */}
        {multipleVariants ? (
          <div className="mt-1.5 flex items-center gap-1.5">
            {swatchVariants.length > 0 ? (
              <>
                <div className="flex items-center gap-1">
                  {swatchVariants.slice(0, 4).map((variant) => (
                    <span
                      key={variant.id}
                      title={variant.label}
                      className="h-3.5 w-3.5 rounded-full border border-charcoal/20"
                      style={{ backgroundColor: variant.color_hex ?? '#EAE2D9' }}
                    />
                  ))}
                </div>
                <span className="text-[10px] text-charcoal/65 a11y-muted">
                  {variants.length} tonos
                </span>
              </>
            ) : (
              <span className="text-[10px] font-medium text-charcoal/65 a11y-muted">
                {variants.length} tamaños · {defaultVariant.label}
              </span>
            )}
          </div>
        ) : (
          <p className="mt-1 text-[11px] text-charcoal/60 a11y-muted">
            {defaultVariant.label !== 'Único' ? defaultVariant.label : product.category}
          </p>
        )}

        {/* Precios + botón agregar al fondo */}
        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            {defaultVariant.compare_at_price &&
              defaultVariant.compare_at_price > defaultVariant.price && (
                <span className="text-[11px] text-charcoal/45 line-through a11y-muted">
                  {formatArsPrice(defaultVariant.compare_at_price)}
                </span>
              )}
            <span className="text-sm font-bold text-sage a11y-price">
              {formatArsPrice(defaultVariant.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={handlePrimaryAction}
            className={`mt-2.5 flex w-full items-center justify-center gap-1 rounded-full py-2 text-xs font-semibold transition-colors ${
              justAdded
                ? 'bg-sage text-pure'
                : 'bg-rose text-pure hover:bg-rose-hover a11y-cta'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Agregado</span>
              </>
            ) : multipleVariants && onSelectProduct ? (
              <span>{swatchVariants.length > 0 ? 'Elegir tono' : 'Elegir tamaño'}</span>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Agregar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

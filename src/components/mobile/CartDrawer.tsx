import { useEffect } from 'react';
import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { trackEvent } from '@/services/analyticsService';
import { calculateCartSummary, useCartStore } from '@/store/useCartStore';
import { formatArsPrice, getDiscountPercentage } from '@/utils/productHelpers';
import { buildWhatsAppCartUrl } from '@/utils/whatsappBuilder';

export function CartDrawer() {
  const navigate = useNavigate();

  const items = useCartStore((state) => state.items);
  const appliedComboDiscounts = useCartStore((state) => state.appliedComboDiscounts);
  const isOpen = useCartStore((state) => state.isOpen);
  const closeCart = useCartStore((state) => state.closeCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const { settings } = useStoreSettings();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const summary = calculateCartSummary(items, appliedComboDiscounts);
  const freeShippingThreshold = settings?.free_shipping_threshold ?? 65000;
  const whatsappPhone = settings?.whatsapp_phone ?? '5491155550199';

  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - summary.total);
  const freeShippingProgress = Math.min(
    100,
    Math.round((summary.total / freeShippingThreshold) * 100),
  );
  const hasFreeShipping = items.length > 0 && remainingForFreeShipping === 0;

  const whatsappUrl = buildWhatsAppCartUrl({
    phone: whatsappPhone,
    items,
    summary,
    freeShippingThreshold,
  });

  const handleStartCheckout = () => {
    void trackEvent({
      event_type: 'checkout_started',
      metadata: {
        item_count: summary.totalItems,
        total: summary.total,
      },
    });
    closeCart();
    navigate('/checkout');
  };

  const handleWhatsAppClick = () => {
    void trackEvent({
      event_type: 'whatsapp_cart_click',
      metadata: {
        item_count: summary.totalItems,
        total: summary.total,
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Mi Carrito — Tus elegidos de Showroom de Lilen"
    >
      {/* Backdrop difuminado */}
      <button
        type="button"
        aria-label="Cerrar carrito"
        onClick={closeCart}
        className="fixed inset-0 bg-charcoal/45 backdrop-blur-[2px]"
      />

      {/* Contenedor alineado al marco mobile 430px */}
      <div className="relative flex w-full max-w-[430px] justify-end pointer-events-none">
        <aside className="pointer-events-auto relative z-10 flex h-dvh w-[92%] max-w-[380px] flex-col border-l border-sand-deep bg-ivory shadow-boutique-lg">
          {/* Cabecera */}
          <div className="flex items-center justify-between border-b border-sand px-4 py-3.5 bg-pure/80">
            <div>
              <h2 className="font-serif text-2xl font-semibold leading-none text-charcoal">
                Mi Carrito
              </h2>
              <p className="mt-1 text-xs text-charcoal/70 a11y-muted">
                Tus elegidos de Showroom de Lilen
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-charcoal/60 hover:bg-sand/60 hover:text-charcoal"
                >
                  Vaciar
                </button>
              )}
              <button
                type="button"
                onClick={closeCart}
                aria-label="Cerrar carrito"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-sand/70 text-charcoal hover:bg-sand transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {items.length === 0 ? (
            /* Estado Vacío */
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sand/75 text-gold">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 font-serif text-2xl font-semibold text-charcoal">
                Tu carrito está vacío
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-charcoal/70 a11y-muted">
                Explorá las puertas de nuestras marcas o consultá al Asesor Virtual para sumar tus favoritos.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-6 rounded-full bg-rose px-6 py-2.5 text-sm font-semibold text-pure hover:bg-rose-hover transition-colors a11y-cta"
              >
                Seguir explorando
              </button>
            </div>
          ) : (
            <>
              {/* Barra dinámica de Envío Gratis */}
              <div className="border-b border-sand bg-pure px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-charcoal">
                  <Truck
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 ${
                      hasFreeShipping ? 'text-sage' : 'text-gold'
                    }`}
                  />
                  {hasFreeShipping ? (
                    <span className="text-sage a11y-price">
                      ¡Felicitaciones! Tenés Envío Gratis en este pedido.
                    </span>
                  ) : (
                    <span>
                      Te faltan{' '}
                      <strong className="text-sage a11y-price">
                        {formatArsPrice(remainingForFreeShipping)}
                      </strong>{' '}
                      para <strong className="text-charcoal">Envío Gratis</strong>
                    </span>
                  )}
                </div>
                <div
                  role="progressbar"
                  aria-label="Progreso hacia envío gratis"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={freeShippingProgress}
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-sand"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      hasFreeShipping ? 'bg-sage' : 'bg-gold'
                    }`}
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>

              {/* Lista scrollable de ítems identificados por variantId */}
              <ul className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
                {items.map((item) => {
                  const discountPct = getDiscountPercentage(
                    item.unitPrice,
                    item.compareAtPrice,
                  );
                  const showVariant =
                    item.variantLabel &&
                    item.variantLabel.toLowerCase() !== 'único';
                  const isImmediate = item.fulfillmentType === 'immediate_stock';

                  return (
                    <li
                      key={item.variantId}
                      className="rounded-2xl border border-sand-deep bg-pure p-3 shadow-xs a11y-surface"
                    >
                      <div className="flex gap-3">
                        {/* Foto */}
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-sand bg-ivory">
                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                            className="h-full w-full object-cover"
                          />
                          {discountPct !== null && (
                            <span className="absolute top-1 left-1 rounded-full bg-rose px-1.5 py-0.5 text-[9px] font-bold text-pure a11y-cta">
                              -{discountPct}%
                            </span>
                          )}
                        </div>

                        {/* Detalle del ítem */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="inline-flex items-center gap-1 rounded-full bg-sand/75 px-2 py-0.5 text-[10px] font-semibold text-charcoal">
                                <span
                                  aria-hidden="true"
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{ backgroundColor: item.brandAccentColor }}
                                />
                                {item.brandName}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  isImmediate
                                    ? 'bg-sage/15 text-sage a11y-price'
                                    : 'bg-sand/60 text-charcoal/80'
                                }`}
                              >
                                {isImmediate ? 'Entrega Inmediata' : 'Por Pedido'}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.variantId)}
                              aria-label={`Quitar ${item.productName} del carrito`}
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-charcoal/50 hover:bg-sand/60 hover:text-rose transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <h3 className="mt-1 line-clamp-2 font-serif text-base font-semibold leading-snug text-charcoal">
                            {item.productName}
                          </h3>

                          {/* Variante elegida si aplica */}
                          {showVariant && (
                            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-charcoal/75 a11y-muted">
                              {item.colorHex && (
                                <span
                                  aria-hidden="true"
                                  className="h-3 w-3 shrink-0 rounded-full border border-charcoal/20"
                                  style={{ backgroundColor: item.colorHex }}
                                />
                              )}
                              <span>Variante: {item.variantLabel}</span>
                            </div>
                          )}

                          {item.comboName && (
                            <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-gold">
                              <Sparkles className="h-3 w-3" />
                              <span>Parte de {item.comboName}</span>
                            </p>
                          )}

                          {/* Precios + selector - 1 + */}
                          <div className="mt-2.5 flex items-end justify-between gap-2">
                            <div>
                              {item.compareAtPrice &&
                                item.compareAtPrice > item.unitPrice && (
                                  <p className="text-[11px] text-charcoal/45 line-through a11y-muted">
                                    {formatArsPrice(item.compareAtPrice * item.quantity)}
                                  </p>
                                )}
                              <p className="text-sm font-bold text-sage a11y-price">
                                {formatArsPrice(item.unitPrice * item.quantity)}
                              </p>
                            </div>

                            <div className="flex items-center gap-1 rounded-full border border-sand-deep bg-ivory p-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.variantId, item.quantity - 1)
                                }
                                aria-label={`Restar una unidad de ${item.productName}`}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-charcoal hover:bg-sand/70"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-5 text-center text-xs font-bold text-charcoal">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.variantId, item.quantity + 1)
                                }
                                aria-label={`Sumar una unidad de ${item.productName}`}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-charcoal hover:bg-sand/70"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Resumen y CTAs */}
              <div className="border-t border-sand-deep bg-pure px-4 pt-3.5 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-3">
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-charcoal/75 a11y-muted">
                    <span>Subtotal ({summary.totalItems} u.)</span>
                    <span>{formatArsPrice(summary.originalSubtotal)}</span>
                  </div>

                  {summary.discountTotal > 0 && (
                    <div className="flex items-center justify-between font-semibold text-rose">
                      <span>Descuento aplicado</span>
                      <span>-{formatArsPrice(summary.discountTotal)}</span>
                    </div>
                  )}

                  <div className="flex items-baseline justify-between border-t border-sand pt-2 text-base font-bold text-charcoal">
                    <span>Total</span>
                    <span className="text-lg text-sage a11y-price">
                      {formatArsPrice(summary.total)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {/* CTA Principal */}
                  <button
                    type="button"
                    onClick={handleStartCheckout}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-rose py-3 text-sm font-semibold text-pure hover:bg-rose-hover transition-colors a11y-cta"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Iniciar Compra</span>
                  </button>

                  {/* CTA Secundario: Rescate por WhatsApp */}
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleWhatsAppClick}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-sage bg-ivory py-2.5 text-xs font-semibold text-sage hover:bg-sage/10 transition-colors a11y-price"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span>Consultar / Enviar pedido por WhatsApp</span>
                  </a>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

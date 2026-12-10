import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { createOrder } from '@/services/orderService';
import {
  calculateCartSummary,
  useCartStore,
  type CartItem,
} from '@/store/useCartStore';
import type { DeliveryMethod, Order } from '@/types';
import { formatArsPrice } from '@/utils/productHelpers';
import { buildWhatsAppOrderConfirmationUrl } from '@/utils/whatsappBuilder';

interface ConfirmedOrderState {
  order: Order;
  itemsSnapshot: CartItem[];
}

export function CheckoutView() {
  const items = useCartStore((state) => state.items);
  const appliedComboDiscounts = useCartStore((state) => state.appliedComboDiscounts);
  const clearCart = useCartStore((state) => state.clearCart);
  const openCart = useCartStore((state) => state.openCart);

  const { settings, loading: settingsLoading } = useStoreSettings();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup');

  const [street, setStreet] = useState('');
  const [streetNumber, setStreetNumber] = useState('');
  const [floorOrApt, setFloorOrApt] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedOrderState | null>(null);

  const summary = calculateCartSummary(items, appliedComboDiscounts);
  const freeShippingThreshold = settings?.free_shipping_threshold ?? 65000;
  const standardShippingCost = settings?.standard_shipping_cost ?? 6500;
  const whatsappPhone = settings?.whatsapp_phone ?? '5491155550199';
  const pickupLabel =
    settings?.pickup_location_label ?? 'Retiro sin cargo en Showroom (zona centro)';

  const qualifiesFreeShipping = summary.total >= freeShippingThreshold;
  const shippingCost =
    deliveryMethod === 'pickup' || qualifiesFreeShipping ? 0 : standardShippingCost;
  const finalTotal = summary.total + shippingCost;

  const immediateItemsCount = items
    .filter((item) => item.fulfillmentType === 'immediate_stock')
    .reduce((acc, item) => acc + item.quantity, 0);
  const onOrderItemsCount = items
    .filter((item) => item.fulfillmentType === 'on_order')
    .reduce((acc, item) => acc + item.quantity, 0);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const snapshot = items.map((item) => ({ ...item }));
      const result = await createOrder({
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        delivery_method: deliveryMethod,
        shipping_address:
          deliveryMethod === 'shipping'
            ? {
                street: street.trim(),
                number: streetNumber.trim(),
                floor_or_apartment: floorOrApt.trim() || undefined,
                city: city.trim(),
                province: province.trim(),
                postal_code: postalCode.trim(),
                notes: notes.trim() || undefined,
              }
            : null,
        items: snapshot,
        appliedComboDiscounts,
        channel: 'online',
      });

      setConfirmed({
        order: result.order,
        itemsSnapshot: snapshot,
      });
      clearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'No pudimos confirmar tu pedido. Revisá los datos e intentá nuevamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* Pantalla de éxito */
  if (confirmed) {
    const whatsappConfirmUrl = buildWhatsAppOrderConfirmationUrl({
      phone: whatsappPhone,
      order: confirmed.order,
      items: confirmed.itemsSnapshot,
    });

    return (
      <section className="space-y-4">
        <div className="rounded-3xl border border-sage/40 bg-pure p-6 text-center shadow-boutique a11y-surface">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage/15 text-sage">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
            Pedido confirmado · Simulación local
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-charcoal">
            ¡Gracias, {confirmed.order.customer_name}!
          </h1>
          <p className="mt-1.5 text-sm text-charcoal/75 a11y-muted">
            Tu orden quedó registrada con el número:
          </p>

          <p className="mt-3 inline-block rounded-full border border-sand-deep bg-ivory px-5 py-1.5 font-mono text-base font-bold text-charcoal">
            {confirmed.order.order_number}
          </p>

          <div className="mt-5 space-y-2 rounded-2xl border border-sand bg-ivory p-4 text-left text-xs">
            <div className="flex justify-between">
              <span className="text-charcoal/70 a11y-muted">Entrega</span>
              <span className="font-semibold text-charcoal">
                {confirmed.order.delivery_method === 'pickup'
                  ? 'Retiro en Showroom'
                  : 'Envío a domicilio'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal/70 a11y-muted">Envío</span>
              <span className="font-semibold text-sage a11y-price">
                {confirmed.order.shipping_cost === 0
                  ? 'Gratis'
                  : formatArsPrice(confirmed.order.shipping_cost)}
              </span>
            </div>
            <div className="flex justify-between border-t border-sand pt-2 text-sm font-bold">
              <span className="text-charcoal">Total</span>
              <span className="text-sage a11y-price">
                {formatArsPrice(confirmed.order.total)}
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            <a
              href={whatsappConfirmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-sage py-3 text-sm font-semibold text-pure hover:opacity-95 transition-opacity"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Enviar comprobante por WhatsApp</span>
            </a>

            <Link
              to="/"
              className="flex w-full items-center justify-center rounded-full border border-sand-deep bg-ivory py-2.5 text-xs font-semibold text-charcoal hover:bg-sand/60 transition-colors a11y-surface"
            >
              Volver al Showroom
            </Link>
          </div>
        </div>
      </section>
    );
  }

  /* Estado vacío si entra a /checkout sin ítems */
  if (items.length === 0) {
    return (
      <section className="rounded-3xl border border-sand-deep bg-pure px-6 py-10 text-center shadow-boutique a11y-surface">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sand/70 text-gold">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
          Tu carrito está vacío
        </h1>
        <p className="mt-1.5 text-sm text-charcoal/70 a11y-muted">
          Sumá productos al carrito antes de iniciar la compra.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center justify-center rounded-full bg-rose px-6 py-2.5 text-sm font-semibold text-pure hover:bg-rose-hover a11y-cta"
        >
          Explorar el Showroom
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-2">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-sand-deep bg-pure px-3 py-1.5 text-xs font-semibold text-charcoal hover:bg-sand/50 a11y-surface"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Volver</span>
        </Link>

        <button
          type="button"
          onClick={openCart}
          className="text-xs font-semibold text-rose hover:underline"
        >
          Editar carrito ({summary.totalItems})
        </button>
      </header>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
          Finalizar Compra
        </p>
        <h1 className="font-serif text-3xl font-semibold text-charcoal">
          Confirmá tu pedido
        </h1>
      </div>

      {/* Resumen de elegidos y disponibilidad */}
      <section
        aria-label="Resumen de productos"
        className="rounded-2xl border border-sand-deep bg-pure p-4 shadow-boutique space-y-3 a11y-surface"
      >
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          {immediateItemsCount > 0 && (
            <span className="rounded-full bg-sage/15 px-2.5 py-1 text-sage a11y-price">
              {immediateItemsCount} de Entrega Inmediata
            </span>
          )}
          {onOrderItemsCount > 0 && (
            <span className="rounded-full bg-sand px-2.5 py-1 text-charcoal">
              {onOrderItemsCount} Por Pedido de ciclo
            </span>
          )}
        </div>

        <ul className="divide-y divide-sand text-xs">
          {items.map((item) => (
            <li
              key={item.variantId}
              className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-charcoal">
                  {item.quantity}x {item.productName}
                </p>
                <p className="text-[11px] text-charcoal/65 a11y-muted">
                  {item.brandName}
                  {item.variantLabel && item.variantLabel !== 'Único'
                    ? ` · ${item.variantLabel}`
                    : ''}
                </p>
              </div>
              <span className="shrink-0 font-bold text-sage a11y-price">
                {formatArsPrice(item.unitPrice * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Formulario de Checkout */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Datos de contacto */}
        <section className="rounded-2xl border border-sand-deep bg-pure p-4 shadow-boutique space-y-3 a11y-surface">
          <h2 className="font-serif text-xl font-semibold text-charcoal">
            1. Tus datos de contacto
          </h2>

          <div className="space-y-2.5">
            <label className="block">
              <span className="text-xs font-semibold text-charcoal">
                Nombre y apellido *
              </span>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ej. María Laura Gómez"
                className="mt-1 w-full rounded-xl border border-sand-deep bg-ivory px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:bg-pure focus:outline-none a11y-surface"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-charcoal">
                WhatsApp / Teléfono *
              </span>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Ej. 11 5555-1234"
                className="mt-1 w-full rounded-xl border border-sand-deep bg-ivory px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:bg-pure focus:outline-none a11y-surface"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-charcoal">
                Email *
              </span>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="tuemail@ejemplo.com"
                className="mt-1 w-full rounded-xl border border-sand-deep bg-ivory px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:bg-pure focus:outline-none a11y-surface"
              />
            </label>
          </div>
        </section>

        {/* Método de entrega */}
        <section className="rounded-2xl border border-sand-deep bg-pure p-4 shadow-boutique space-y-3 a11y-surface">
          <h2 className="font-serif text-xl font-semibold text-charcoal">
            2. Forma de entrega
          </h2>

          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={() => setDeliveryMethod('pickup')}
              aria-pressed={deliveryMethod === 'pickup'}
              className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                deliveryMethod === 'pickup'
                  ? 'border-charcoal bg-ivory ring-1 ring-gold/60'
                  : 'border-sand-deep bg-pure hover:bg-ivory/60'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <div>
                  <p className="text-xs font-bold text-charcoal">
                    Retiro en Showroom
                  </p>
                  <p className="mt-0.5 text-[11px] text-charcoal/70 a11y-muted">
                    {pickupLabel}
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-xs font-bold text-sage a11y-price">
                Gratis
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDeliveryMethod('shipping')}
              aria-pressed={deliveryMethod === 'shipping'}
              className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                deliveryMethod === 'shipping'
                  ? 'border-charcoal bg-ivory ring-1 ring-gold/60'
                  : 'border-sand-deep bg-pure hover:bg-ivory/60'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <div>
                  <p className="text-xs font-bold text-charcoal">
                    Envío a domicilio
                  </p>
                  <p className="mt-0.5 text-[11px] text-charcoal/70 a11y-muted">
                    {qualifiesFreeShipping
                      ? '¡Bonificado por superar el monto mínimo!'
                      : `Gratis desde ${formatArsPrice(freeShippingThreshold)}`}
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-xs font-bold text-sage a11y-price">
                {qualifiesFreeShipping
                  ? 'Gratis'
                  : formatArsPrice(standardShippingCost)}
              </span>
            </button>
          </div>

          {deliveryMethod === 'shipping' && (
            <div className="mt-2 space-y-2.5 rounded-2xl border border-sand bg-ivory/70 p-3.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold">
                <MapPin className="h-3.5 w-3.5" />
                <span>Dirección de envío</span>
              </p>

              <div className="grid grid-cols-3 gap-2">
                <label className="col-span-2 block">
                  <span className="text-[11px] font-semibold text-charcoal">
                    Calle *
                  </span>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Av. Santa Fe"
                    className="mt-1 w-full rounded-xl border border-sand-deep bg-pure px-3 py-2 text-xs text-charcoal focus:border-gold focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold text-charcoal">
                    Número *
                  </span>
                  <input
                    type="text"
                    required
                    value={streetNumber}
                    onChange={(e) => setStreetNumber(e.target.value)}
                    placeholder="1420"
                    className="mt-1 w-full rounded-xl border border-sand-deep bg-pure px-3 py-2 text-xs text-charcoal focus:border-gold focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] font-semibold text-charcoal">
                    Piso / Depto
                  </span>
                  <input
                    type="text"
                    value={floorOrApt}
                    onChange={(e) => setFloorOrApt(e.target.value)}
                    placeholder="Opcional"
                    className="mt-1 w-full rounded-xl border border-sand-deep bg-pure px-3 py-2 text-xs text-charcoal focus:border-gold focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold text-charcoal">
                    Código Postal *
                  </span>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="1425"
                    className="mt-1 w-full rounded-xl border border-sand-deep bg-pure px-3 py-2 text-xs text-charcoal focus:border-gold focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] font-semibold text-charcoal">
                    Localidad *
                  </span>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="CABA"
                    className="mt-1 w-full rounded-xl border border-sand-deep bg-pure px-3 py-2 text-xs text-charcoal focus:border-gold focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-semibold text-charcoal">
                    Provincia *
                  </span>
                  <input
                    type="text"
                    required
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    placeholder="Buenos Aires"
                    className="mt-1 w-full rounded-xl border border-sand-deep bg-pure px-3 py-2 text-xs text-charcoal focus:border-gold focus:outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[11px] font-semibold text-charcoal">
                  Referencias de entrega
                </span>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Timbre, franja horaria..."
                  className="mt-1 w-full rounded-xl border border-sand-deep bg-pure px-3 py-2 text-xs text-charcoal focus:border-gold focus:outline-none"
                />
              </label>
            </div>
          )}
        </section>

        {/* Resumen económico y confirmación */}
        <section className="rounded-2xl border border-sand-deep bg-pure p-4 shadow-boutique space-y-3 a11y-surface">
          <div className="flex items-start gap-2 rounded-xl border border-gold/30 bg-ivory px-3 py-2.5 text-[11px] text-charcoal/80 a11y-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
            <span>
              <strong>Modo local de prueba:</strong> este checkout simula el pago online sin cobrar nada. Al conectar Supabase se activará la pasarela de pago real.
            </span>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-charcoal/75 a11y-muted">
              <span>Subtotal</span>
              <span>{formatArsPrice(summary.originalSubtotal)}</span>
            </div>

            {summary.discountTotal > 0 && (
              <div className="flex justify-between font-semibold text-rose">
                <span>Descuento aplicado</span>
                <span>-{formatArsPrice(summary.discountTotal)}</span>
              </div>
            )}

            <div className="flex justify-between text-charcoal/75 a11y-muted">
              <span>Envío</span>
              <span className="font-semibold text-sage a11y-price">
                {shippingCost === 0 ? 'Gratis' : formatArsPrice(shippingCost)}
              </span>
            </div>

            <div className="flex items-baseline justify-between border-t border-sand pt-2 text-base font-bold text-charcoal">
              <span>Total a pagar</span>
              <span className="text-xl text-sage a11y-price">
                {formatArsPrice(finalTotal)}
              </span>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-rose/50 bg-rose/10 px-3.5 py-2.5 text-xs font-medium text-charcoal"
            >
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || settingsLoading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-rose py-3.5 text-sm font-semibold text-pure hover:bg-rose-hover disabled:opacity-60 transition-colors a11y-cta"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Confirmando pedido…</span>
              </>
            ) : (
              <span>Confirmar pedido · {formatArsPrice(finalTotal)}</span>
            )}
          </button>
        </section>
      </form>
    </div>
  );
}

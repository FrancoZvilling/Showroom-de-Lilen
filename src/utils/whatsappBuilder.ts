import type { CartItem, CartSummary } from '@/store/useCartStore';
import type { Order } from '@/types';
import { formatArsPrice } from '@/utils/productHelpers';

function formatVariantSuffix(item: CartItem): string {
  if (!item.variantLabel || item.variantLabel.toLowerCase() === 'único') {
    return '';
  }
  return ` (${item.variantLabel})`;
}

function formatFulfillmentTag(item: CartItem): string {
  return item.fulfillmentType === 'immediate_stock'
    ? 'Entrega Inmediata'
    : 'Por Pedido';
}

export function buildWhatsAppCartMessage(params: {
  items: CartItem[];
  summary: CartSummary;
  freeShippingThreshold: number;
}): string {
  const { items, summary, freeShippingThreshold } = params;

  const lines: string[] = [
    '¡Hola Lilen! Te envío mis elegidos de *Showroom de Lilen*:',
    '',
  ];

  for (const item of items) {
    const lineTotal = formatArsPrice(item.unitPrice * item.quantity);
    const variantSuffix = formatVariantSuffix(item);
    const comboSuffix = item.comboName ? ` · Combo: ${item.comboName}` : '';
    lines.push(
      `• *${item.brandName}* — ${item.productName}${variantSuffix} x${item.quantity} (${lineTotal}) · _${formatFulfillmentTag(item)}_${comboSuffix}`,
    );
  }

  lines.push('');
  lines.push(`Subtotal: ${formatArsPrice(summary.originalSubtotal)}`);
  if (summary.discountTotal > 0) {
    lines.push(`Descuento aplicado: -${formatArsPrice(summary.discountTotal)}`);
  }
  lines.push(`*Total estimado: ${formatArsPrice(summary.total)}*`);

  if (summary.total >= freeShippingThreshold) {
    lines.push('✨ ¡Alcanza Envío Gratis!');
  } else {
    const remaining = freeShippingThreshold - summary.total;
    lines.push(`(Faltan ${formatArsPrice(remaining)} para Envío Gratis)`);
  }

  lines.push('');
  lines.push('¿Me confirmás disponibilidad y cómo coordinamos?');

  return lines.join('\n');
}

export function buildWhatsAppCartUrl(params: {
  phone: string;
  items: CartItem[];
  summary: CartSummary;
  freeShippingThreshold: number;
}): string {
  const message = buildWhatsAppCartMessage({
    items: params.items,
    summary: params.summary,
    freeShippingThreshold: params.freeShippingThreshold,
  });
  return `https://wa.me/${params.phone}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppOrderConfirmationUrl(params: {
  phone: string;
  order: Order;
  items: CartItem[];
}): string {
  const { phone, order, items } = params;

  const lines: string[] = [
    `¡Hola Lilen! Acabo de confirmar mi pedido *${order.order_number}* en *Showroom de Lilen*:`,
    '',
  ];

  for (const item of items) {
    const variantSuffix = formatVariantSuffix(item);
    lines.push(
      `• ${item.brandName} — ${item.productName}${variantSuffix} x${item.quantity} · _${formatFulfillmentTag(item)}_`,
    );
  }

  lines.push('');
  lines.push(`Cliente: ${order.customer_name}`);
  lines.push(
    `Entrega: ${
      order.delivery_method === 'pickup'
        ? 'Retiro sin cargo en Showroom'
        : 'Envío a domicilio'
    }`,
  );
  if (order.delivery_method === 'shipping' && order.shipping_address) {
    const addr = order.shipping_address;
    const extra = addr.floor_or_apartment ? ` (${addr.floor_or_apartment})` : '';
    lines.push(
      `Dirección: ${addr.street} ${addr.number}${extra}, ${addr.city}, ${addr.province} (CP ${addr.postal_code})`,
    );
  }
  lines.push(`*Total: ${formatArsPrice(order.total)}*`);

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

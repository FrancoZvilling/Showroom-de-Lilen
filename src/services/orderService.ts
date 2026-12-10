import {
  getActiveCycleByBrandId,
  getStoreSettings,
} from '@/services/catalogService';
import { getDataSource } from '@/services/supabaseClient';
import {
  calculateCartSummary,
  type AppliedComboDiscount,
  type CartItem,
} from '@/store/useCartStore';
import type {
  DeliveryMethod,
  Order,
  OrderChannel,
  OrderItem,
  ShippingAddress,
} from '@/types';

const MOCK_ORDERS_STORAGE_KEY = 'lilen_mock_orders_v1';

export interface CreateOrderInput {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_method: DeliveryMethod;
  shipping_address: ShippingAddress | null;
  items: CartItem[];
  appliedComboDiscounts: AppliedComboDiscount[];
  channel: OrderChannel;
}

export interface CreateOrderResult {
  order: Order;
  orderItems: OrderItem[];
  isSimulated: boolean;
}

function readStoredMockOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(MOCK_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

function saveStoredMockOrder(order: Order): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = readStoredMockOrders();
    window.localStorage.setItem(
      MOCK_ORDERS_STORAGE_KEY,
      JSON.stringify([order, ...existing].slice(0, 20)),
    );
  } catch {
    // Silencioso si localStorage no está disponible
  }
}

/**
 * Crea un pedido aplicando validaciones y recálculo definitivo de totales/envío.
 * En modo 'mock' simula la respuesta que luego entregará la Edge Function de Supabase.
 */
export async function createOrder(
  input: CreateOrderInput,
): Promise<CreateOrderResult> {
  if (input.items.length === 0) {
    throw new Error('Tu carrito está vacío. Agregá al menos un producto para continuar.');
  }

  const trimmedName = input.customer_name.trim();
  const trimmedPhone = input.customer_phone.trim();
  const trimmedEmail = input.customer_email.trim();

  if (trimmedName.length < 2) {
    throw new Error('Ingresá tu nombre y apellido.');
  }
  if (trimmedPhone.length < 6) {
    throw new Error('Ingresá un teléfono o WhatsApp válido para contactarte.');
  }
  if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
    throw new Error('Ingresá un email válido para enviarte el comprobante.');
  }

  if (input.delivery_method === 'shipping') {
    const addr = input.shipping_address;
    if (
      !addr ||
      !addr.street.trim() ||
      !addr.number.trim() ||
      !addr.city.trim() ||
      !addr.province.trim() ||
      !addr.postal_code.trim()
    ) {
      throw new Error('Completá los datos de dirección para el envío a domicilio.');
    }
  }

  if (getDataSource() !== 'mock') {
    throw new Error(
      '[orderService.createOrder] La Edge Function de checkout en Supabase aún no está desplegada.',
    );
  }

  // Simular latencia breve de red para verificar estados de carga en UI
  await new Promise((resolve) => window.setTimeout(resolve, 450));

  const settings = await getStoreSettings();
  const summary = calculateCartSummary(input.items, input.appliedComboDiscounts);

  const qualifiesFreeShipping = summary.total >= settings.free_shipping_threshold;
  const shippingCost =
    input.delivery_method === 'pickup' || qualifiesFreeShipping
      ? 0
      : settings.standard_shipping_cost;

  const finalTotal = summary.total + shippingCost;
  const orderId = crypto.randomUUID();
  const existingOrders = readStoredMockOrders();
  const orderSequence = 1001 + existingOrders.length;
  const orderNumber = `LIL-${orderSequence}`;

  const order: Order = {
    id: orderId,
    order_number: orderNumber,
    customer_name: trimmedName,
    customer_phone: trimmedPhone,
    customer_email: trimmedEmail,
    delivery_method: input.delivery_method,
    shipping_address:
      input.delivery_method === 'shipping' ? input.shipping_address : null,
    subtotal: summary.originalSubtotal,
    discount_total: summary.discountTotal,
    shipping_cost: shippingCost,
    total: finalTotal,
    status: input.channel === 'online' ? 'paid' : 'pending',
    payment_provider: input.channel === 'online' ? 'mock_online' : null,
    payment_id:
      input.channel === 'online' ? `MOCK-PAY-${Date.now().toString().slice(-6)}` : null,
    channel: input.channel,
    created_at: new Date().toISOString(),
  };

  // Asociar ítems por pedido al cycle_id activo de su marca (preparado para Fase 2)
  const orderItems: OrderItem[] = await Promise.all(
    input.items.map(async (item) => {
      const cycle =
        item.fulfillmentType === 'on_order'
          ? await getActiveCycleByBrandId(item.brandId)
          : null;

      return {
        id: crypto.randomUUID(),
        order_id: orderId,
        product_id: item.productId,
        variant_id: item.variantId,
        brand_id: item.brandId,
        combo_id: item.comboId,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        fulfillment_type: item.fulfillmentType,
        cycle_id: cycle?.id ?? null,
      };
    }),
  );

  saveStoredMockOrder(order);

  return {
    order,
    orderItems,
    isSimulated: true,
  };
}

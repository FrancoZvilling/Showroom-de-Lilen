export type ProductCategory =
  | 'perfumeria'
  | 'skincare'
  | 'maquillaje'
  | 'cuerpo'
  | 'regalos'
  | 'otros';

export type VariantType = 'default' | 'tone' | 'size' | 'color';

export type SensoryOccasion = 'dia' | 'noche' | 'versatil';

export type OlfactoryFamily =
  | 'floral'
  | 'frutal'
  | 'dulce'
  | 'amaderada'
  | 'citrica'
  | 'oriental'
  | 'fresca';

export type SkinType = 'seca' | 'mixta' | 'grasa' | 'sensible' | 'todo_tipo';

export type ComboRole = 'fragancia' | 'complemento' | 'presentacion';

export type ComboDiscountType = 'percentage' | 'fixed';

export type DeliveryMethod = 'pickup' | 'shipping';

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'preparing'
  | 'delivered'
  | 'cancelled';

export type OrderChannel = 'online' | 'whatsapp';

export type FulfillmentType = 'immediate_stock' | 'on_order';

export type AnalyticsEventType =
  | 'view_brand'
  | 'quiz_completed'
  | 'combo_built'
  | 'add_to_cart'
  | 'whatsapp_cart_click'
  | 'checkout_started';

export interface Brand {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  logo_url: string;
  showroom_image_url: string;
  accent_color: string;
  hotspot_x?: number;
  hotspot_y?: number;
  is_active: boolean;
  sort_order: number;
}

export interface Cycle {
  id: string;
  brand_id: string;
  name: string;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
}

export interface Product {
  id: string;
  brand_id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  short_description: string;
  base_image_url: string;
  is_cycle_promo: boolean;
  is_combo_eligible: boolean;
  combo_role: ComboRole | null;
  is_active: boolean;
  created_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  label: string;
  variant_type: VariantType;
  color_hex: string | null;
  image_url: string | null;
  price: number;
  compare_at_price: number | null;
  immediate_stock: number;
  available_on_order: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface ProductSensoryProfile {
  product_id: string;
  olfactory_family: OlfactoryFamily | null;
  skin_type: SkinType | null;
  occasion: SensoryOccasion;
  intensity: 1 | 2 | 3 | 4 | 5;
  notes: string[];
  similar_to_text: string | null;
}

export interface ComboSlotConfig {
  step: number;
  role: ComboRole;
  title: string;
  subtitle: string;
  allowed_categories: ProductCategory[];
  required: boolean;
}

export interface Combo {
  id: string;
  name: string;
  slug: string;
  description: string;
  discount_type: ComboDiscountType;
  discount_value: number;
  slots_config: ComboSlotConfig[];
  is_active: boolean;
}

export interface StoreSettingsMap {
  free_shipping_threshold: number;
  standard_shipping_cost: number;
  whatsapp_phone: string;
  store_display_name: string;
  pickup_location_label: string;
  currency_code: 'ARS';
  announcement_text: string;
  panorama_image_url?: string | null;
  ambient_doors_image_url?: string | null;
}

export interface StoreSettingRow<K extends keyof StoreSettingsMap = keyof StoreSettingsMap> {
  key: K;
  value: StoreSettingsMap[K];
}

export interface ShippingAddress {
  street: string;
  number: string;
  floor_or_apartment?: string;
  city: string;
  province: string;
  postal_code: string;
  notes?: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_method: DeliveryMethod;
  shipping_address: ShippingAddress | null;
  subtotal: number;
  discount_total: number;
  shipping_cost: number;
  total: number;
  status: OrderStatus;
  payment_provider: string | null;
  payment_id: string | null;
  channel: OrderChannel;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string;
  brand_id: string;
  combo_id: string | null;
  quantity: number;
  unit_price: number;
  fulfillment_type: FulfillmentType;
  cycle_id: string | null;
}

export interface AnalyticsEventInput {
  event_type: AnalyticsEventType;
  brand_id?: string | null;
  product_id?: string | null;
  metadata?: Record<string, unknown>;
}

export interface AnalyticsEvent extends AnalyticsEventInput {
  id: string;
  created_at: string;
}

export interface ProductWithDetails extends Product {
  brand: Brand;
  variants: ProductVariant[];
  sensory_profile: ProductSensoryProfile | null;
}

export interface CycleWithBrand extends Cycle {
  brand: Brand;
}

export interface ProductQueryFilters {
  brandSlug?: string;
  brandId?: string;
  category?: ProductCategory;
  onlyImmediateStock?: boolean;
  onlyCyclePromos?: boolean;
  onlyComboEligible?: boolean;
  comboRole?: ComboRole;
  searchQuery?: string;
}

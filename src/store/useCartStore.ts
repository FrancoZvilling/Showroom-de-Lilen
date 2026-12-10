import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FulfillmentType, ProductVariant, ProductWithDetails, VariantType } from '@/types';
import { getVariantFulfillmentType, getVariantImageUrl } from '@/utils/productHelpers';

export interface CartItem {
  variantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  brandId: string;
  brandName: string;
  brandSlug: string;
  brandAccentColor: string;
  variantLabel: string;
  variantType: VariantType;
  colorHex: string | null;
  imageUrl: string;
  unitPrice: number;
  compareAtPrice: number | null;
  fulfillmentType: FulfillmentType;
  immediateStock: number;
  quantity: number;
  comboId: string | null;
  comboName: string | null;
}

export interface AppliedComboDiscount {
  id: string;
  comboId: string;
  comboName: string;
  discountAmount: number;
}

export interface CartSummary {
  totalItems: number;
  originalSubtotal: number;
  catalogDiscount: number;
  comboDiscount: number;
  discountTotal: number;
  subtotal: number;
  total: number;
}

interface CartState {
  items: CartItem[];
  appliedComboDiscounts: AppliedComboDiscount[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (
    product: ProductWithDetails,
    variant: ProductVariant,
    quantity?: number,
    comboMeta?: { comboId: string; comboName: string } | null,
  ) => void;
  applyComboDiscount: (discount: AppliedComboDiscount) => void;
  updateQuantity: (variantId: string, nextQuantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
}

export function calculateCartSummary(
  items: CartItem[],
  appliedComboDiscounts: AppliedComboDiscount[],
): CartSummary {
  let totalItems = 0;
  let originalSubtotal = 0;
  let subtotal = 0;

  for (const item of items) {
    totalItems += item.quantity;
    const baseUnitPrice =
      item.compareAtPrice && item.compareAtPrice > item.unitPrice
        ? item.compareAtPrice
        : item.unitPrice;
    originalSubtotal += baseUnitPrice * item.quantity;
    subtotal += item.unitPrice * item.quantity;
  }

  const catalogDiscount = Math.max(0, originalSubtotal - subtotal);
  const rawComboDiscount = appliedComboDiscounts.reduce(
    (acc, entry) => acc + entry.discountAmount,
    0,
  );
  const comboDiscount = Math.min(subtotal, Math.max(0, rawComboDiscount));
  const total = Math.max(0, subtotal - comboDiscount);

  return {
    totalItems,
    originalSubtotal,
    catalogDiscount,
    comboDiscount,
    discountTotal: catalogDiscount + comboDiscount,
    subtotal,
    total,
  };
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      appliedComboDiscounts: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      addItem: (product, variant, quantity = 1, comboMeta = null) =>
        set((state) => {
          const safeQty = Math.max(1, quantity);
          const existingIndex = state.items.findIndex(
            (item) => item.variantId === variant.id,
          );

          if (existingIndex >= 0) {
            const updated = [...state.items];
            const current = updated[existingIndex];
            updated[existingIndex] = {
              ...current,
              quantity: current.quantity + safeQty,
              comboId: comboMeta?.comboId ?? current.comboId,
              comboName: comboMeta?.comboName ?? current.comboName,
            };
            return { items: updated };
          }

          const newItem: CartItem = {
            variantId: variant.id,
            productId: product.id,
            productSlug: product.slug,
            productName: product.name,
            brandId: product.brand.id,
            brandName: product.brand.name,
            brandSlug: product.brand.slug,
            brandAccentColor: product.brand.accent_color,
            variantLabel: variant.label,
            variantType: variant.variant_type,
            colorHex: variant.color_hex,
            imageUrl: getVariantImageUrl(product, variant),
            unitPrice: variant.price,
            compareAtPrice: variant.compare_at_price,
            fulfillmentType: getVariantFulfillmentType(variant),
            immediateStock: variant.immediate_stock,
            quantity: safeQty,
            comboId: comboMeta?.comboId ?? null,
            comboName: comboMeta?.comboName ?? null,
          };

          return { items: [...state.items, newItem] };
        }),

      applyComboDiscount: (discount) =>
        set((state) => ({
          appliedComboDiscounts: [...state.appliedComboDiscounts, discount],
        })),

      updateQuantity: (variantId, nextQuantity) =>
        set((state) => {
          if (nextQuantity <= 0) {
            const remaining = state.items.filter((item) => item.variantId !== variantId);
            return {
              items: remaining,
              appliedComboDiscounts: remaining.length === 0 ? [] : state.appliedComboDiscounts,
            };
          }
          return {
            items: state.items.map((item) =>
              item.variantId === variantId ? { ...item, quantity: nextQuantity } : item,
            ),
          };
        }),

      removeItem: (variantId) =>
        set((state) => {
          const remaining = state.items.filter((item) => item.variantId !== variantId);
          return {
            items: remaining,
            appliedComboDiscounts: remaining.length === 0 ? [] : state.appliedComboDiscounts,
          };
        }),

      clearCart: () => set({ items: [], appliedComboDiscounts: [] }),
    }),
    {
      name: 'lilen_cart_v1',
      partialize: (state) => ({
        items: state.items,
        appliedComboDiscounts: state.appliedComboDiscounts,
      }),
    },
  ),
);

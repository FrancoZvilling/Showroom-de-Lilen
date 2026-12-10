import type { FulfillmentType, ProductVariant, ProductWithDetails } from '@/types';

export function getActiveVariants(product: ProductWithDetails): ProductVariant[] {
  return [...product.variants]
    .filter((variant) => variant.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export function hasMultipleVariants(product: ProductWithDetails): boolean {
  return getActiveVariants(product).length > 1;
}

export function hasImmediateStock(product: ProductWithDetails): boolean {
  return getActiveVariants(product).some((variant) => variant.immediate_stock > 0);
}

export function getDefaultVariant(
  product: ProductWithDetails,
  preferImmediateStock = false,
): ProductVariant {
  const variants = getActiveVariants(product);
  if (variants.length === 0) {
    throw new Error(`El producto "${product.name}" no tiene variantes activas.`);
  }

  if (preferImmediateStock) {
    const inStockVariant = variants.find((variant) => variant.immediate_stock > 0);
    if (inStockVariant) return inStockVariant;
  }

  return variants[0];
}

export function getVariantFulfillmentType(variant: ProductVariant): FulfillmentType {
  return variant.immediate_stock > 0 ? 'immediate_stock' : 'on_order';
}

export function getDiscountPercentage(
  price: number,
  compareAtPrice: number | null,
): number | null {
  if (!compareAtPrice || compareAtPrice <= price) {
    return null;
  }
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function getVariantImageUrl(
  product: ProductWithDetails,
  variant: ProductVariant,
): string {
  return variant.image_url ?? product.base_image_url;
}

export function formatArsPrice(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
}

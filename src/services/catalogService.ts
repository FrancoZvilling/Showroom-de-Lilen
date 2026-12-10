import {
  MOCK_BRANDS,
  MOCK_COMBOS,
  MOCK_CYCLES,
  MOCK_PRODUCTS,
  MOCK_PRODUCT_VARIANTS,
  MOCK_SENSORY_PROFILES,
  MOCK_STORE_SETTINGS,
} from '@/mocks/catalogMock';
import { getDataSource } from '@/services/supabaseClient';
import type {
  Brand,
  Combo,
  Cycle,
  CycleWithBrand,
  ProductQueryFilters,
  ProductWithDetails,
  StoreSettingsMap,
} from '@/types';
import { hasImmediateStock } from '@/utils/productHelpers';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function assertMockMode(operation: string): void {
  if (getDataSource() !== 'mock') {
    throw new Error(
      `[catalogService.${operation}] Modo Supabase aún no activado. Ejecutá primero las migraciones SQL y completá el adaptador de Supabase.`,
    );
  }
}

function buildMockProductsWithDetails(): ProductWithDetails[] {
  const activeBrandById = new Map(
    MOCK_BRANDS.filter((brand) => brand.is_active).map((brand) => [brand.id, brand]),
  );

  const sensoryByProductId = new Map(
    MOCK_SENSORY_PROFILES.map((profile) => [profile.product_id, profile]),
  );

  const variantsByProductId = new Map<string, typeof MOCK_PRODUCT_VARIANTS>();
  for (const variant of MOCK_PRODUCT_VARIANTS) {
    if (!variant.is_active) continue;
    const list = variantsByProductId.get(variant.product_id) ?? [];
    list.push({ ...variant });
    variantsByProductId.set(variant.product_id, list);
  }

  const results: ProductWithDetails[] = [];

  for (const product of MOCK_PRODUCTS) {
    if (!product.is_active) continue;
    const brand = activeBrandById.get(product.brand_id);
    if (!brand) continue;

    const variants = (variantsByProductId.get(product.id) ?? []).sort(
      (a, b) => a.sort_order - b.sort_order,
    );
    if (variants.length === 0) continue;

    const sensory = sensoryByProductId.get(product.id) ?? null;

    results.push({
      ...product,
      brand: { ...brand },
      variants,
      sensory_profile: sensory ? { ...sensory, notes: [...sensory.notes] } : null,
    });
  }

  return results;
}

export async function getActiveBrands(): Promise<Brand[]> {
  assertMockMode('getActiveBrands');

  return MOCK_BRANDS.filter((brand) => brand.is_active)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((brand) => ({ ...brand }));
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
  assertMockMode('getBrandBySlug');

  const normalizedSlug = normalizeText(slug);
  const found = MOCK_BRANDS.find(
    (brand) => brand.is_active && normalizeText(brand.slug) === normalizedSlug,
  );
  return found ? { ...found } : null;
}

export async function getActiveCycles(): Promise<CycleWithBrand[]> {
  assertMockMode('getActiveCycles');

  const brandById = new Map(
    MOCK_BRANDS.filter((brand) => brand.is_active).map((brand) => [brand.id, brand]),
  );
  const nowMs = Date.now();

  return MOCK_CYCLES.filter((cycle) => {
    if (!cycle.is_active) return false;
    if (!brandById.has(cycle.brand_id)) return false;
    return Date.parse(cycle.ends_at) > nowMs;
  })
    .sort((a, b) => Date.parse(a.ends_at) - Date.parse(b.ends_at))
    .map((cycle) => {
      const brand = brandById.get(cycle.brand_id);
      if (!brand) {
        throw new Error(`Marca no encontrada para el ciclo ${cycle.id}`);
      }
      return {
        ...cycle,
        brand: { ...brand },
      };
    });
}

export async function getActiveCycleByBrandId(brandId: string): Promise<Cycle | null> {
  assertMockMode('getActiveCycleByBrandId');

  const nowMs = Date.now();
  const found = MOCK_CYCLES.find(
    (cycle) =>
      cycle.is_active &&
      cycle.brand_id === brandId &&
      Date.parse(cycle.ends_at) > nowMs,
  );
  return found ? { ...found } : null;
}

export async function getProducts(
  filters: ProductQueryFilters = {},
): Promise<ProductWithDetails[]> {
  assertMockMode('getProducts');

  let items = buildMockProductsWithDetails();

  if (filters.brandId) {
    items = items.filter((item) => item.brand_id === filters.brandId);
  }

  if (filters.brandSlug) {
    const normalizedSlug = normalizeText(filters.brandSlug);
    items = items.filter((item) => normalizeText(item.brand.slug) === normalizedSlug);
  }

  if (filters.category) {
    items = items.filter((item) => item.category === filters.category);
  }

  if (filters.onlyImmediateStock) {
    items = items.filter((item) => hasImmediateStock(item));
  }

  if (filters.onlyCyclePromos) {
    items = items.filter((item) => item.is_cycle_promo);
  }

  if (filters.onlyComboEligible) {
    items = items.filter((item) => item.is_combo_eligible);
  }

  if (filters.comboRole) {
    items = items.filter((item) => item.combo_role === filters.comboRole);
  }

  if (filters.searchQuery && filters.searchQuery.trim().length > 0) {
    const query = normalizeText(filters.searchQuery);
    items = items.filter((item) => {
      const searchableChunks = [
        item.name,
        item.short_description,
        item.category,
        item.brand.name,
        ...(item.sensory_profile?.notes ?? []),
        item.sensory_profile?.olfactory_family ?? '',
        ...item.variants.map((variant) => variant.label),
      ];
      return searchableChunks.some((chunk) => normalizeText(chunk).includes(query));
    });
  }

  return items;
}

export async function getProductBySlug(slug: string): Promise<ProductWithDetails | null> {
  assertMockMode('getProductBySlug');

  const normalizedSlug = normalizeText(slug);
  const products = buildMockProductsWithDetails();
  return products.find((item) => normalizeText(item.slug) === normalizedSlug) ?? null;
}

export async function getActiveCombos(): Promise<Combo[]> {
  assertMockMode('getActiveCombos');

  return MOCK_COMBOS.filter((combo) => combo.is_active).map((combo) => ({
    ...combo,
    slots_config: combo.slots_config.map((slot) => ({
      ...slot,
      allowed_categories: [...slot.allowed_categories],
    })),
  }));
}

export async function getStoreSettings(): Promise<StoreSettingsMap> {
  assertMockMode('getStoreSettings');

  return { ...MOCK_STORE_SETTINGS };
}

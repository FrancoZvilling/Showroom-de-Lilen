import { useCallback, useEffect, useMemo, useState } from 'react';
import { getActiveCombos, getProducts } from '@/services/catalogService';
import { trackEvent } from '@/services/analyticsService';
import { useCartStore } from '@/store/useCartStore';
import type {
  Combo,
  ComboSlotConfig,
  ProductVariant,
  ProductWithDetails,
} from '@/types';
import { getDefaultVariant } from '@/utils/productHelpers';

export interface ComboSlotSelection {
  product: ProductWithDetails;
  variant: ProductVariant;
}

export interface ComboPricingSummary {
  subtotal: number;
  discountAmount: number;
  finalTotal: number;
  selectedCount: number;
  requiredCount: number;
  isComplete: boolean;
}

export interface UseComboBuilderResult {
  combos: Combo[];
  selectedCombo: Combo | null;
  activeStepIndex: number;
  selections: Record<number, ComboSlotSelection>;
  pricing: ComboPricingSummary;
  loading: boolean;
  error: string | null;
  reload: () => void;
  selectCombo: (comboId: string) => void;
  setActiveStepIndex: (index: number) => void;
  getEligibleProductsForSlot: (slot: ComboSlotConfig) => ProductWithDetails[];
  selectItemForStep: (
    stepNumber: number,
    product: ProductWithDetails,
    variant?: ProductVariant,
    autoAdvance?: boolean,
  ) => void;
  clearStepSelection: (stepNumber: number) => void;
  resetSelections: () => void;
  addComboToCart: () => boolean;
}

export function useComboBuilder(
  onlyImmediateStock: boolean,
): UseComboBuilderResult {
  const addItem = useCartStore((state) => state.addItem);
  const applyComboDiscount = useCartStore((state) => state.applyComboDiscount);
  const openCart = useCartStore((state) => state.openCart);

  const [combos, setCombos] = useState<Combo[]>([]);
  const [eligibleProducts, setEligibleProducts] = useState<ProductWithDetails[]>([]);
  const [selectedComboId, setSelectedComboId] = useState<string | null>(null);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [selections, setSelections] = useState<Record<number, ComboSlotSelection>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([
      getActiveCombos(),
      getProducts({ onlyComboEligible: true, onlyImmediateStock }),
    ])
      .then(([loadedCombos, loadedProducts]) => {
        if (!active) return;
        setCombos(loadedCombos);
        setEligibleProducts(loadedProducts);
        setSelectedComboId((prev) => {
          if (prev && loadedCombos.some((c) => c.id === prev)) return prev;
          return loadedCombos[0]?.id ?? null;
        });

        // Filtrar selecciones previas que ya no estén disponibles tras cambiar el switch de stock
        const allowedProductIds = new Set(loadedProducts.map((p) => p.id));
        setSelections((prev) => {
          const next: Record<number, ComboSlotSelection> = {};
          for (const [stepKey, entry] of Object.entries(prev)) {
            const matchedProduct = loadedProducts.find(
              (p) => p.id === entry.product.id,
            );
            if (!matchedProduct || !allowedProductIds.has(entry.product.id)) {
              continue;
            }
            const refreshedVariant =
              matchedProduct.variants.find(
                (v) =>
                  v.id === entry.variant.id &&
                  (!onlyImmediateStock || v.immediate_stock > 0),
              ) ?? getDefaultVariant(matchedProduct, onlyImmediateStock);
            next[Number(stepKey)] = {
              product: matchedProduct,
              variant: refreshedVariant,
            };
          }
          return next;
        });

        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'No pudimos cargar los combos disponibles.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [onlyImmediateStock, tick]);

  const selectedCombo = useMemo(
    () => combos.find((combo) => combo.id === selectedComboId) ?? combos[0] ?? null,
    [combos, selectedComboId],
  );

  const selectCombo = useCallback((comboId: string) => {
    setSelectedComboId(comboId);
    setSelections({});
    setActiveStepIndex(0);
  }, []);

  const getEligibleProductsForSlot = useCallback(
    (slot: ComboSlotConfig): ProductWithDetails[] => {
      return eligibleProducts.filter((product) =>
        slot.allowed_categories.includes(product.category),
      );
    },
    [eligibleProducts],
  );

  const selectItemForStep = useCallback(
    (
      stepNumber: number,
      product: ProductWithDetails,
      variant?: ProductVariant,
      autoAdvance = true,
    ) => {
      const resolvedVariant =
        variant ?? getDefaultVariant(product, onlyImmediateStock);

      setSelections((prev) => {
        const next = {
          ...prev,
          [stepNumber]: { product, variant: resolvedVariant },
        };

        if (autoAdvance && selectedCombo) {
          const nextPendingIdx = selectedCombo.slots_config.findIndex(
            (slot) => slot.required && !next[slot.step],
          );
          if (nextPendingIdx >= 0) {
            setActiveStepIndex(nextPendingIdx);
          }
        }

        return next;
      });
    },
    [onlyImmediateStock, selectedCombo],
  );

  const clearStepSelection = useCallback((stepNumber: number) => {
    setSelections((prev) => {
      const next = { ...prev };
      delete next[stepNumber];
      return next;
    });
  }, []);

  const resetSelections = useCallback(() => {
    setSelections({});
    setActiveStepIndex(0);
  }, []);

  const pricing = useMemo<ComboPricingSummary>(() => {
    if (!selectedCombo) {
      return {
        subtotal: 0,
        discountAmount: 0,
        finalTotal: 0,
        selectedCount: 0,
        requiredCount: 0,
        isComplete: false,
      };
    }

    const slots = selectedCombo.slots_config;
    const requiredSlots = slots.filter((slot) => slot.required);
    let subtotal = 0;
    let selectedCount = 0;

    for (const slot of slots) {
      const entry = selections[slot.step];
      if (entry) {
        subtotal += entry.variant.price;
        selectedCount += 1;
      }
    }

    const isComplete = requiredSlots.every((slot) => Boolean(selections[slot.step]));

    let discountAmount = 0;
    if (subtotal > 0) {
      if (selectedCombo.discount_type === 'percentage') {
        discountAmount = Math.round(
          subtotal * (selectedCombo.discount_value / 100),
        );
      } else {
        discountAmount = Math.min(subtotal, selectedCombo.discount_value);
      }
    }

    return {
      subtotal,
      discountAmount,
      finalTotal: Math.max(0, subtotal - discountAmount),
      selectedCount,
      requiredCount: requiredSlots.length,
      isComplete,
    };
  }, [selectedCombo, selections]);

  const addComboToCart = useCallback((): boolean => {
    if (!selectedCombo || !pricing.isComplete) {
      return false;
    }

    const chosenEntries = selectedCombo.slots_config
      .map((slot) => selections[slot.step])
      .filter((entry): entry is ComboSlotSelection => Boolean(entry));

    for (const entry of chosenEntries) {
      addItem(entry.product, entry.variant, 1, {
        comboId: selectedCombo.id,
        comboName: selectedCombo.name,
      });
    }

    if (pricing.discountAmount > 0) {
      applyComboDiscount({
        id: `${selectedCombo.id}-${Date.now()}`,
        comboId: selectedCombo.id,
        comboName: selectedCombo.name,
        discountAmount: pricing.discountAmount,
      });
    }

    void trackEvent({
      event_type: 'combo_built',
      brand_id: chosenEntries[0]?.product.brand.id ?? null,
      product_id: chosenEntries[0]?.product.id ?? null,
      metadata: {
        combo_id: selectedCombo.id,
        combo_slug: selectedCombo.slug,
        variant_ids: chosenEntries.map((e) => e.variant.id),
        subtotal: pricing.subtotal,
        discount_amount: pricing.discountAmount,
        final_total: pricing.finalTotal,
      },
    });

    resetSelections();
    openCart();
    return true;
  }, [
    selectedCombo,
    pricing,
    selections,
    addItem,
    applyComboDiscount,
    resetSelections,
    openCart,
  ]);

  return {
    combos,
    selectedCombo,
    activeStepIndex,
    selections,
    pricing,
    loading,
    error,
    reload,
    selectCombo,
    setActiveStepIndex,
    getEligibleProductsForSlot,
    selectItemForStep,
    clearStepSelection,
    resetSelections,
    addComboToCart,
  };
}

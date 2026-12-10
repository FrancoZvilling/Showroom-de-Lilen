import { useState } from 'react';
import {
  Check,
  Gift,
  Info,
  Package,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { AvailabilitySwitch } from '@/components/mobile/AvailabilitySwitch';
import { ProductDetailBottomSheet } from '@/components/mobile/ProductDetailBottomSheet';
import { useComboBuilder } from '@/hooks/useComboBuilder';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import type { Combo, ProductVariant, ProductWithDetails } from '@/types';
import {
  formatArsPrice,
  getActiveVariants,
  getDefaultVariant,
  getVariantImageUrl,
  hasMultipleVariants,
} from '@/utils/productHelpers';

function formatComboDiscountBadge(combo: Combo): string {
  if (combo.discount_type === 'percentage') {
    return `${combo.discount_value}% OFF`;
  }
  return `-${formatArsPrice(combo.discount_value)}`;
}

export function ComboBuilderView() {
  const onlyImmediateStock = usePreferencesStore((state) => state.onlyImmediateStock);
  const setOnlyImmediateStock = usePreferencesStore(
    (state) => state.setOnlyImmediateStock,
  );

  const builder = useComboBuilder(onlyImmediateStock);
  const [inspectProduct, setInspectProduct] = useState<ProductWithDetails | null>(
    null,
  );
  // Variante preseleccionada por tarjeta antes de confirmar "Elegir"
  const [draftVariants, setDraftVariants] = useState<Record<string, string>>({});

  const activeSlot =
    builder.selectedCombo?.slots_config[builder.activeStepIndex] ?? null;
  const slotProducts = activeSlot
    ? builder.getEligibleProductsForSlot(activeSlot)
    : [];

  const getProductChosenVariant = (
    product: ProductWithDetails,
    stepSelectionVariant?: ProductVariant,
  ): ProductVariant => {
    const activeVariants = getActiveVariants(product);
    const draftId = draftVariants[product.id];
    if (draftId) {
      const match = activeVariants.find((v) => v.id === draftId);
      if (match) return match;
    }
    if (stepSelectionVariant) return stepSelectionVariant;
    return getDefaultVariant(product, onlyImmediateStock);
  };

  return (
    <div className="space-y-4">
      {/* Encabezado editorial */}
      <header className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
          <Gift className="h-3.5 w-3.5" />
          <span>Cajas de Regalo & Ahorro en vivo</span>
        </p>
        <h1 className="font-serif text-3xl font-semibold leading-tight text-charcoal">
          Armador de Combos
        </h1>
        <p className="text-sm text-charcoal/70 a11y-muted">
          Combiná tus favoritos de cualquier marca y obtené descuento automático al completar los pasos.
        </p>
      </header>

      <AvailabilitySwitch />

      {/* Loading */}
      {builder.loading && (
        <div className="space-y-3" aria-busy="true">
          <div className="h-20 w-full animate-pulse rounded-2xl bg-sand/70" />
          <div className="h-44 w-full animate-pulse rounded-3xl bg-sand/70" />
          <div className="h-32 w-full animate-pulse rounded-2xl bg-sand/70" />
        </div>
      )}

      {/* Error */}
      {builder.error && (
        <div className="rounded-2xl border border-rose/40 bg-pure p-6 text-center">
          <p className="text-sm font-medium text-charcoal">{builder.error}</p>
          <button
            type="button"
            onClick={builder.reload}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-rose px-4 py-2 text-xs font-semibold text-pure a11y-cta"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reintentar</span>
          </button>
        </div>
      )}

      {/* Empty combos */}
      {!builder.loading && !builder.error && !builder.selectedCombo && (
        <div className="rounded-2xl border border-sand-deep bg-pure p-6 text-center">
          <p className="text-sm text-charcoal/75 a11y-muted">
            No hay combos activos disponibles en este momento.
          </p>
        </div>
      )}

      {/* Contenido principal */}
      {!builder.loading && !builder.error && builder.selectedCombo && (
        <>
          {/* 1. Selector de tipo de combo */}
          <section aria-label="Elegí tu tipo de combo" className="space-y-2">
            <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              {builder.combos.map((combo) => {
                const isSelected = combo.id === builder.selectedCombo?.id;
                return (
                  <button
                    key={combo.id}
                    type="button"
                    onClick={() => builder.selectCombo(combo.id)}
                    aria-pressed={isSelected}
                    className={`flex w-[215px] shrink-0 flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-charcoal bg-pure ring-1 ring-gold/60 shadow-boutique'
                        : 'border-sand-deep bg-pure/70 hover:bg-pure a11y-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-rose px-2.5 py-0.5 text-[10px] font-bold text-pure a11y-cta">
                        {formatComboDiscountBadge(combo)}
                      </span>
                      <span className="text-[10px] font-semibold text-charcoal/60 a11y-muted">
                        {combo.slots_config.length} pasos
                      </span>
                    </div>
                    <p className="mt-2 font-serif text-lg font-semibold leading-snug text-charcoal">
                      {combo.name}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-charcoal/70 a11y-muted">
                      {combo.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Vista previa viva de la Caja / Combo + Cálculo de ahorro */}
          <section
            aria-label="Vista previa de tu combo"
            className={`rounded-3xl border bg-pure p-4 shadow-boutique space-y-3.5 a11y-surface ${
              builder.pricing.isComplete ? 'border-gold' : 'border-sand-deep'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand/75 text-gold">
                  <Package className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-serif text-xl font-semibold leading-none text-charcoal">
                    Tu {builder.selectedCombo.name}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-charcoal/65 a11y-muted">
                    {builder.pricing.selectedCount} de {builder.pricing.requiredCount}{' '}
                    pasos elegidos
                  </p>
                </div>
              </div>

              {builder.pricing.selectedCount > 0 && (
                <button
                  type="button"
                  onClick={builder.resetSelections}
                  className="text-[11px] font-semibold text-charcoal/65 hover:text-rose"
                >
                  Reiniciar
                </button>
              )}
            </div>

            {/* Slots de la caja */}
            <div className="space-y-2">
              {builder.selectedCombo.slots_config.map((slot, idx) => {
                const chosen = builder.selections[slot.step];
                const isCurrent = idx === builder.activeStepIndex;

                return (
                  <div
                    key={slot.step}
                    className={`flex items-center justify-between gap-2.5 rounded-2xl border p-2.5 transition-colors ${
                      isCurrent
                        ? 'border-gold bg-ivory'
                        : chosen
                          ? 'border-sage/35 bg-ivory/60'
                          : 'border-dashed border-sand-deep bg-ivory/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => builder.setActiveStepIndex(idx)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      {chosen ? (
                        <img
                          src={getVariantImageUrl(chosen.product, chosen.variant)}
                          alt={chosen.product.name}
                          className="h-11 w-11 shrink-0 rounded-xl border border-sand bg-pure object-cover"
                        />
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sand/70 text-xs font-bold text-charcoal">
                          {slot.step}
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-gold">
                          Paso {slot.step} · {slot.title}
                        </p>
                        {chosen ? (
                          <>
                            <p className="truncate text-xs font-bold text-charcoal">
                              {chosen.product.name}
                            </p>
                            <p className="truncate text-[11px] text-charcoal/70 a11y-muted">
                              {chosen.product.brand.name}
                              {chosen.variant.label !== 'Único'
                                ? ` · ${chosen.variant.label}`
                                : ''}{' '}
                              ·{' '}
                              <strong className="text-sage a11y-price">
                                {formatArsPrice(chosen.variant.price)}
                              </strong>
                            </p>
                          </>
                        ) : (
                          <p className="text-xs text-charcoal/60 a11y-muted">
                            Tocá para elegir un producto
                          </p>
                        )}
                      </div>
                    </button>

                    {chosen && (
                      <button
                        type="button"
                        onClick={() => builder.clearStepSelection(slot.step)}
                        aria-label={`Quitar selección del paso ${slot.step}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-charcoal/50 hover:bg-sand/70 hover:text-rose"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Cálculo automático del descuento en tiempo real */}
            <div className="rounded-2xl border border-sand bg-ivory px-3.5 py-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-charcoal/75 a11y-muted">
                <span>Subtotal elegido</span>
                <span>{formatArsPrice(builder.pricing.subtotal)}</span>
              </div>

              <div className="flex justify-between font-semibold text-rose">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    Ahorro combo ({formatComboDiscountBadge(builder.selectedCombo)})
                  </span>
                </span>
                <span>
                  {builder.pricing.discountAmount > 0
                    ? `-${formatArsPrice(builder.pricing.discountAmount)}`
                    : '$ 0'}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-t border-sand pt-2 text-sm font-bold text-charcoal">
                <span>Total del combo</span>
                <span className="text-lg text-sage a11y-price">
                  {formatArsPrice(builder.pricing.finalTotal)}
                </span>
              </div>
            </div>

            {/* CTA principal del combo */}
            <button
              type="button"
              disabled={!builder.pricing.isComplete}
              onClick={builder.addComboToCart}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-rose py-3 text-sm font-semibold text-pure hover:bg-rose-hover disabled:bg-sand-deep disabled:text-charcoal/55 transition-colors a11y-cta"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>
                {builder.pricing.isComplete
                  ? `Agregar combo al carrito · ${formatArsPrice(builder.pricing.finalTotal)}`
                  : `Completá los ${builder.pricing.requiredCount} pasos para agregar`}
              </span>
            </button>
          </section>

          {/* 3. Selector guiado paso a paso */}
          {activeSlot && (
            <section
              aria-label={`Elegir productos para ${activeSlot.title}`}
              className="space-y-3"
            >
              {/* Tabs de pasos */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {builder.selectedCombo.slots_config.map((slot, idx) => {
                  const isCurrent = idx === builder.activeStepIndex;
                  const isDone = Boolean(builder.selections[slot.step]);
                  return (
                    <button
                      key={slot.step}
                      type="button"
                      onClick={() => builder.setActiveStepIndex(idx)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        isCurrent
                          ? 'bg-charcoal text-pure'
                          : isDone
                            ? 'border border-sage/40 bg-sage/15 text-sage a11y-price'
                            : 'border border-sand-deep bg-pure text-charcoal/80 hover:bg-sand/50 a11y-surface'
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <span>{slot.step}.</span>
                      )}
                      <span>{slot.title}</span>
                    </button>
                  );
                })}
              </div>

              <div className="px-0.5">
                <h3 className="font-serif text-2xl font-semibold text-charcoal">
                  Paso {activeSlot.step}: {activeSlot.title}
                </h3>
                <p className="text-xs text-charcoal/70 a11y-muted">
                  {activeSlot.subtitle}
                </p>
              </div>

              {slotProducts.length === 0 ? (
                <div className="rounded-2xl border border-sand-deep bg-pure p-5 text-center">
                  <p className="text-xs text-charcoal/75 a11y-muted">
                    No hay opciones con entrega inmediata para este paso.
                  </p>
                  {onlyImmediateStock && (
                    <button
                      type="button"
                      onClick={() => setOnlyImmediateStock(false)}
                      className="mt-3 rounded-full bg-sage px-4 py-2 text-xs font-semibold text-pure"
                    >
                      Ver también productos por pedido
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {slotProducts.map((product) => {
                    const currentStepSelection = builder.selections[activeSlot.step];
                    const isSelectedProduct =
                      currentStepSelection?.product.id === product.id;

                    const activeVariants = getActiveVariants(product).filter(
                      (variant) => !onlyImmediateStock || variant.immediate_stock > 0,
                    );
                    const chosenVariant = getProductChosenVariant(
                      product,
                      isSelectedProduct ? currentStepSelection.variant : undefined,
                    );
                    const multipleVariants =
                      hasMultipleVariants(product) && activeVariants.length > 1;
                    const usesSwatches = activeVariants.some((v) =>
                      Boolean(v.color_hex),
                    );
                    const isImmediate = chosenVariant.immediate_stock > 0;

                    return (
                      <article
                        key={product.id}
                        className={`rounded-2xl border bg-pure p-3.5 shadow-boutique space-y-3 transition-all a11y-surface ${
                          isSelectedProduct
                            ? 'border-sage ring-1 ring-sage/40'
                            : 'border-sand-deep'
                        }`}
                      >
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => setInspectProduct(product)}
                            className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-sand bg-ivory"
                          >
                            <img
                              src={getVariantImageUrl(product, chosenVariant)}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-full bg-sand/75 px-2 py-0.5 text-[10px] font-semibold text-charcoal">
                                {product.brand.name}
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

                            <h4 className="mt-1 font-serif text-lg font-semibold leading-snug text-charcoal">
                              {product.name}
                            </h4>

                            <div className="mt-1 flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-sage a11y-price">
                                {formatArsPrice(chosenVariant.price)}
                              </span>

                              <button
                                type="button"
                                onClick={() => setInspectProduct(product)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold hover:underline"
                              >
                                <Info className="h-3.5 w-3.5" />
                                <span>Ver ficha</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Selector inline de variantes cuando tiene > 1 */}
                        {multipleVariants && (
                          <div className="flex flex-wrap items-center gap-1.5 border-t border-sand pt-2.5">
                            {activeVariants.map((variant) => {
                              const isVariantActive = variant.id === chosenVariant.id;
                              return (
                                <button
                                  key={variant.id}
                                  type="button"
                                  onClick={() => {
                                    setDraftVariants((prev) => ({
                                      ...prev,
                                      [product.id]: variant.id,
                                    }));
                                    if (isSelectedProduct) {
                                      builder.selectItemForStep(
                                        activeSlot.step,
                                        product,
                                        variant,
                                        false,
                                      );
                                    }
                                  }}
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                    isVariantActive
                                      ? 'border-charcoal bg-charcoal text-pure'
                                      : 'border-sand-deep bg-ivory text-charcoal hover:bg-sand/50'
                                  }`}
                                >
                                  {usesSwatches && variant.color_hex && (
                                    <span
                                      aria-hidden="true"
                                      className="h-3 w-3 rounded-full border border-pure/60"
                                      style={{ backgroundColor: variant.color_hex }}
                                    />
                                  )}
                                  <span>{variant.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            builder.selectItemForStep(
                              activeSlot.step,
                              product,
                              chosenVariant,
                              true,
                            )
                          }
                          className={`flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition-colors ${
                            isSelectedProduct
                              ? 'bg-sage text-pure'
                              : 'bg-rose text-pure hover:bg-rose-hover a11y-cta'
                          }`}
                        >
                          {isSelectedProduct ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Elegido para el Paso {activeSlot.step}</span>
                            </>
                          ) : (
                            <span>Elegir para mi combo</span>
                          )}
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </>
      )}

      {/* Bottom Sheet para consultar Tarjeta Sensorial */}
      <ProductDetailBottomSheet
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
        source="combo_builder_inspect"
      />
    </div>
  );
}

import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Droplets,
  Flame,
  Flower2,
  Gift,
  Heart,
  MessageCircle,
  Moon,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { AdvisorChatPanel } from '@/components/mobile/AdvisorChatPanel';
import { AvailabilitySwitch } from '@/components/mobile/AvailabilitySwitch';
import { ProductDetailBottomSheet } from '@/components/mobile/ProductDetailBottomSheet';
import { useAdvisorChat } from '@/hooks/useAdvisorChat';
import { QUIZ_TOTAL_STEPS, useBeautyQuiz } from '@/hooks/useBeautyQuiz';
import { useProducts } from '@/hooks/useCatalogData';
import { trackEvent } from '@/services/analyticsService';
import { useCartStore } from '@/store/useCartStore';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import type {
  OlfactoryFamily,
  ProductWithDetails,
  SensoryOccasion,
  SkinType,
} from '@/types';
import {
  formatArsPrice,
  getDefaultVariant,
  getVariantImageUrl,
  hasMultipleVariants,
} from '@/utils/productHelpers';
import type {
  QuizGoal,
  QuizIntensityPreference,
} from '@/utils/quizMatcher';

const GOAL_OPTIONS: {
  value: QuizGoal;
  title: string;
  subtitle: string;
  icon: typeof Sparkles;
}[] = [
  {
    value: 'perfumeria',
    title: 'Una Fragancia',
    subtitle: 'Eau de Parfum, Colonia o Body Mist con tu sello.',
    icon: Flower2,
  },
  {
    value: 'cuidado',
    title: 'Skincare o Cuerpo',
    subtitle: 'Sérums faciales, cremas hidratantes y rituales diarios.',
    icon: Droplets,
  },
  {
    value: 'maquillaje',
    title: 'Maquillaje',
    subtitle: 'Labiales, gloss, rubores y bases de larga duración.',
    icon: Heart,
  },
  {
    value: 'sorprendeme',
    title: 'Sorprendeme / Regalo',
    subtitle: 'Exploramos lo mejor de las 6 marcas según tu estilo.',
    icon: Gift,
  },
];

const OLFACTORY_OPTIONS: {
  value: OlfactoryFamily;
  title: string;
  subtitle: string;
}[] = [
  { value: 'floral', title: 'Floral Elegante', subtitle: 'Rosa, jazmín, lirio y pétalos luminosos.' },
  { value: 'dulce', title: 'Dulce & Vainilla', subtitle: 'Vainilla batida, praliné y notas abrazadoras.' },
  { value: 'frutal', title: 'Frutal Chispeante', subtitle: 'Ciruela, mora, maracuyá y frescura vibrante.' },
  { value: 'oriental', title: 'Oriental Sensual', subtitle: 'Haba tonka, pimienta rosa y estela misteriosa.' },
  { value: 'amaderada', title: 'Amaderada Sofisticada', subtitle: 'Oud, maderas cálidas y presencia de nicho.' },
  { value: 'fresca', title: 'Fresca & Radiante', subtitle: 'Limpia, liviana y luminosa para renovar todo el día.' },
];

const SKIN_OPTIONS: {
  value: SkinType;
  title: string;
  subtitle: string;
}[] = [
  { value: 'seca', title: 'Piel Seca', subtitle: 'Busco nutrición profunda y confort duradero.' },
  { value: 'mixta', title: 'Piel Mixta', subtitle: 'Equilibrio entre luminosidad y textura liviana.' },
  { value: 'grasa', title: 'Piel Grasa', subtitle: 'Fórmulas frescas, gel o oil-free sin brillo.' },
  { value: 'sensible', title: 'Piel Sensible', subtitle: 'Ingredientes suaves, calmantes y confortables.' },
  { value: 'todo_tipo', title: 'Todo tipo / No estoy segura', subtitle: 'Opciones universales que funcionan en cualquier piel.' },
];

const OCCASION_OPTIONS: {
  value: SensoryOccasion;
  title: string;
  subtitle: string;
  icon: typeof Sun;
}[] = [
  {
    value: 'dia',
    title: 'Día a día',
    subtitle: 'Oficina, paseos, rutina luminosa y frescura cotidiana.',
    icon: Sun,
  },
  {
    value: 'noche',
    title: 'Noche y eventos',
    subtitle: 'Cenas, salidas especiales y presencia inolvidable.',
    icon: Moon,
  },
  {
    value: 'versatil',
    title: 'Versátil · Todo momento',
    subtitle: 'Que te acompañe desde la mañana hasta la noche.',
    icon: Sparkles,
  },
];

const INTENSITY_OPTIONS: {
  value: QuizIntensityPreference;
  title: string;
  subtitle: string;
  levelText: string;
  icon: typeof Wind;
}[] = [
  {
    value: 'suave',
    title: 'Sutil y delicada',
    subtitle: 'Texturas livianas o aromas cercanos a la piel.',
    levelText: 'Intensidad 1–2',
    icon: Wind,
  },
  {
    value: 'moderada',
    title: 'Equilibrada',
    subtitle: 'Se nota con elegancia sin resultar invasiva.',
    levelText: 'Intensidad 3',
    icon: Sparkles,
  },
  {
    value: 'intensa',
    title: 'Intensa y envolvente',
    subtitle: 'Alta fijación, estela marcada o pigmentación plena.',
    levelText: 'Intensidad 4–5',
    icon: Flame,
  },
];

const RANK_LABELS: Record<1 | 2 | 3, string> = {
  1: '#1 Mejor coincidencia',
  2: '#2 Gran opción',
  3: '#3 También te va a encantar',
};

export function AdvisorQuizView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('modo') === 'chat' ? 'chat' : 'quiz';
  const [activeTab, setActiveTab] = useState<'quiz' | 'chat'>(initialMode);

  const onlyImmediateStock = usePreferencesStore((state) => state.onlyImmediateStock);
  const setOnlyImmediateStock = usePreferencesStore(
    (state) => state.setOnlyImmediateStock,
  );
  const addItem = useCartStore((state) => state.addItem);

  const productsQuery = useProducts({ onlyImmediateStock });
  const quiz = useBeautyQuiz(productsQuery.data);
  const chat = useAdvisorChat(onlyImmediateStock);

  const [selectedProduct, setSelectedProduct] = useState<ProductWithDetails | null>(
    null,
  );
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const switchTab = (mode: 'quiz' | 'chat') => {
    setActiveTab(mode);
    const next = new URLSearchParams(searchParams);
    if (mode === 'chat') {
      next.set('modo', 'chat');
    } else {
      next.delete('modo');
    }
    setSearchParams(next, { replace: true });
  };

  const handleOpenChatWithQuizResults = () => {
    chat.seedFromQuiz({
      answers: quiz.answers,
      topProducts: quiz.recommendations.map((rec) => rec.product),
    });
    switchTab('chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const progressPct = quiz.isCompleted
    ? 100
    : Math.round(((quiz.step + 1) / QUIZ_TOTAL_STEPS) * 100);

  const handleQuickAddFromResult = (product: ProductWithDetails) => {
    if (hasMultipleVariants(product)) {
      setSelectedProduct(product);
      return;
    }

    const variant = getDefaultVariant(product, onlyImmediateStock);
    addItem(product, variant, 1);
    void trackEvent({
      event_type: 'add_to_cart',
      brand_id: product.brand.id,
      product_id: product.id,
      metadata: { variant_id: variant.id, source: 'advisor_quiz' },
    });
    setAddedProductId(product.id);
    window.setTimeout(() => {
      setAddedProductId((current) => (current === product.id ? null : current));
    }, 1500);
  };

  return (
    <div className="space-y-4">
      {/* Cabecera editorial */}
      <header className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Asesor Virtual · 6 Marcas</span>
        </p>
        <h1 className="font-serif text-3xl font-semibold leading-tight text-charcoal">
          {activeTab === 'chat' ? 'Chat con Lilen' : 'Encontrá tu ideal'}
        </h1>
        <p className="text-sm text-charcoal/70 a11y-muted">
          {activeTab === 'chat'
            ? 'Consultame por aromas, tonos, tipo de piel, regalos o entregas hoy.'
            : quiz.isCompleted
              ? 'Seleccionamos tu Top 3 cruzando todas las marcas activas del showroom.'
              : 'Respondé 4 preguntas simples o pasá directo al chat para consultar.'}
        </p>
      </header>

      {/* 1. Filtro global de disponibilidad (arriba, separado visualmente) */}
      <AvailabilitySwitch />

      {/* 2. Tarjetero Boutique: Solapas físicas pegadas al contenedor de Quiz / Chat */}
      <div className="pt-1">
        <div
          role="tablist"
          aria-label="Elegí cómo querés asesorarte"
          className="grid grid-cols-2 gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'quiz'}
            onClick={() => switchTab('quiz')}
            className={`relative flex flex-col items-center justify-center rounded-t-2xl border-x border-t px-3 py-2.5 text-center transition-colors ${
              activeTab === 'quiz'
                ? 'z-10 -mb-px border-sand-deep bg-pure text-charcoal a11y-surface'
                : 'border-sand-deep/65 bg-sand/55 text-charcoal/70 hover:bg-sand/80 a11y-muted'
            }`}
          >
            <span
              aria-hidden="true"
              className={`mb-1.5 h-1 w-9 rounded-full transition-opacity ${
                activeTab === 'quiz' ? 'bg-gold opacity-100' : 'bg-gold/40 opacity-0'
              }`}
            />
            <span className="inline-flex items-center gap-1.5 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold" />
              <span>Quiz Guiado</span>
            </span>
            <span className="mt-0.5 text-[10px] font-medium text-charcoal/65 a11y-muted">
              4 pasos visuales
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'chat'}
            onClick={() => switchTab('chat')}
            className={`relative flex flex-col items-center justify-center rounded-t-2xl border-x border-t px-3 py-2.5 text-center transition-colors ${
              activeTab === 'chat'
                ? 'z-10 -mb-px border-sand-deep bg-pure text-charcoal a11y-surface'
                : 'border-sand-deep/65 bg-sand/55 text-charcoal/70 hover:bg-sand/80 a11y-muted'
            }`}
          >
            <span
              aria-hidden="true"
              className={`mb-1.5 h-1 w-9 rounded-full transition-opacity ${
                activeTab === 'chat' ? 'bg-rose opacity-100' : 'bg-rose/40 opacity-0'
              }`}
            />
            <span className="inline-flex items-center gap-1.5 text-xs font-bold">
              <MessageCircle className="h-3.5 w-3.5 shrink-0 text-rose" />
              <span>Chat con Lilen</span>
            </span>
            <span className="mt-0.5 text-[10px] font-medium text-charcoal/65 a11y-muted">
              Consulta libre
            </span>
          </button>
        </div>

        {/* Cuerpo unido a la solapa activa */}
        <div
          role="tabpanel"
          className={`overflow-hidden border border-sand-deep bg-pure shadow-boutique a11y-surface ${
            activeTab === 'quiz'
              ? 'rounded-b-3xl rounded-tr-2xl'
              : 'rounded-b-3xl rounded-tl-2xl'
          }`}
        >
          {/* Pestaña Chat con Lilen */}
          {activeTab === 'chat' && (
            <AdvisorChatPanel
              chat={chat}
              onSelectProduct={setSelectedProduct}
              embedded
            />
          )}

          {/* Pestaña Quiz Guiado: Estados Loading / Error / Empty / Pasos / Resultados */}
          {activeTab === 'quiz' && productsQuery.loading && (
            <div className="space-y-3 p-4" aria-busy="true">
              <div className="h-3 w-full animate-pulse rounded-full bg-sand/70" />
              <div className="h-24 w-full animate-pulse rounded-2xl bg-sand/70" />
              <div className="h-24 w-full animate-pulse rounded-2xl bg-sand/70" />
              <div className="h-24 w-full animate-pulse rounded-2xl bg-sand/70" />
            </div>
          )}

          {/* Estado Error */}
          {activeTab === 'quiz' && productsQuery.error && (
            <div className="p-6 text-center">
              <p className="text-sm font-medium text-charcoal">{productsQuery.error}</p>
              <button
                type="button"
                onClick={productsQuery.reload}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-rose px-4 py-2 text-xs font-semibold text-pure a11y-cta"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reintentar</span>
              </button>
            </div>
          )}

          {/* Estado Empty */}
          {activeTab === 'quiz' &&
            !productsQuery.loading &&
            !productsQuery.error &&
            productsQuery.data.length === 0 && (
              <div className="p-6 text-center">
                <h2 className="font-serif text-xl font-semibold text-charcoal">
                  No hay productos disponibles con este filtro
                </h2>
                <p className="mt-1.5 text-xs text-charcoal/70 a11y-muted">
                  Activá “Todo el catálogo” para incluir también productos por pedido.
                </p>
                {onlyImmediateStock && (
                  <button
                    type="button"
                    onClick={() => setOnlyImmediateStock(false)}
                    className="mt-4 rounded-full bg-sage px-5 py-2 text-xs font-semibold text-pure"
                  >
                    Ver todo el catálogo
                  </button>
                )}
              </div>
            )}

          {/* Wizard de 4 pasos */}
          {activeTab === 'quiz' &&
            !productsQuery.loading &&
            !productsQuery.error &&
            productsQuery.data.length > 0 &&
            !quiz.isCompleted && (
              <section
                aria-label={`Paso ${quiz.step + 1} de ${QUIZ_TOTAL_STEPS}`}
                className="p-4 space-y-4"
              >
            {/* Barra de progreso + Volver */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                {quiz.step > 0 ? (
                  <button
                    type="button"
                    onClick={quiz.goBack}
                    className="inline-flex items-center gap-1 font-semibold text-charcoal/80 hover:text-charcoal"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Anterior</span>
                  </button>
                ) : (
                  <span className="font-semibold text-gold">Comenzamos</span>
                )}
                <span className="font-semibold text-charcoal/75 a11y-muted">
                  Paso {quiz.step + 1} de {QUIZ_TOTAL_STEPS}
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Progreso del cuestionario"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPct}
                className="h-2 w-full overflow-hidden rounded-full bg-sand"
              >
                <div
                  className="h-full rounded-full bg-rose transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Paso 1: Objetivo */}
            {quiz.step === 0 && (
              <div className="space-y-3">
                <h2 className="font-serif text-2xl font-semibold text-charcoal">
                  ¿Qué estás buscando hoy?
                </h2>
                <div className="space-y-2.5">
                  {GOAL_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = quiz.answers.goal === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => quiz.selectGoal(option.value)}
                        className={`flex w-full items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all active:scale-[0.99] ${
                          isSelected
                            ? 'border-charcoal bg-ivory ring-1 ring-gold/60'
                            : 'border-sand-deep bg-ivory/60 hover:bg-sand/40 a11y-surface'
                        }`}
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pure text-rose shadow-xs border border-sand">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-charcoal">
                            {option.title}
                          </p>
                          <p className="mt-0.5 text-xs text-charcoal/70 a11y-muted">
                            {option.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Paso 2A: Familia Olfativa */}
            {quiz.step === 1 && !quiz.usesSkinStep && (
              <div className="space-y-3">
                <h2 className="font-serif text-2xl font-semibold text-charcoal">
                  ¿Qué familia de aromas te enamora?
                </h2>
                <div className="grid grid-cols-1 gap-2.5">
                  {OLFACTORY_OPTIONS.map((option) => {
                    const isSelected = quiz.answers.olfactoryFamily === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => quiz.selectOlfactoryFamily(option.value)}
                        className={`rounded-2xl border px-4 py-3 text-left transition-all active:scale-[0.99] ${
                          isSelected
                            ? 'border-charcoal bg-ivory ring-1 ring-gold/60'
                            : 'border-sand-deep bg-ivory/60 hover:bg-sand/40 a11y-surface'
                        }`}
                      >
                        <p className="text-sm font-bold text-charcoal">
                          {option.title}
                        </p>
                        <p className="mt-0.5 text-xs text-charcoal/70 a11y-muted">
                          {option.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Paso 2B: Tipo de Piel */}
            {quiz.step === 1 && quiz.usesSkinStep && (
              <div className="space-y-3">
                <h2 className="font-serif text-2xl font-semibold text-charcoal">
                  ¿Cómo describirías tu piel?
                </h2>
                <div className="grid grid-cols-1 gap-2.5">
                  {SKIN_OPTIONS.map((option) => {
                    const isSelected = quiz.answers.skinType === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => quiz.selectSkinType(option.value)}
                        className={`rounded-2xl border px-4 py-3 text-left transition-all active:scale-[0.99] ${
                          isSelected
                            ? 'border-charcoal bg-ivory ring-1 ring-gold/60'
                            : 'border-sand-deep bg-ivory/60 hover:bg-sand/40 a11y-surface'
                        }`}
                      >
                        <p className="text-sm font-bold text-charcoal">
                          {option.title}
                        </p>
                        <p className="mt-0.5 text-xs text-charcoal/70 a11y-muted">
                          {option.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Paso 3: Ocasión */}
            {quiz.step === 2 && (
              <div className="space-y-3">
                <h2 className="font-serif text-2xl font-semibold text-charcoal">
                  ¿Para qué momento lo imaginás?
                </h2>
                <div className="space-y-2.5">
                  {OCCASION_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = quiz.answers.occasion === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => quiz.selectOccasion(option.value)}
                        className={`flex w-full items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all active:scale-[0.99] ${
                          isSelected
                            ? 'border-charcoal bg-ivory ring-1 ring-gold/60'
                            : 'border-sand-deep bg-ivory/60 hover:bg-sand/40 a11y-surface'
                        }`}
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pure text-gold shadow-xs border border-sand">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-charcoal">
                            {option.title}
                          </p>
                          <p className="mt-0.5 text-xs text-charcoal/70 a11y-muted">
                            {option.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Paso 4: Intensidad */}
            {quiz.step === 3 && (
              <div className="space-y-3">
                <h2 className="font-serif text-2xl font-semibold text-charcoal">
                  ¿Qué intensidad preferís?
                </h2>
                <div className="space-y-2.5">
                  {INTENSITY_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = quiz.answers.intensity === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => quiz.selectIntensity(option.value)}
                        className={`flex w-full items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all active:scale-[0.99] ${
                          isSelected
                            ? 'border-charcoal bg-ivory ring-1 ring-gold/60'
                            : 'border-sand-deep bg-ivory/60 hover:bg-sand/40 a11y-surface'
                        }`}
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pure text-rose shadow-xs border border-sand">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-charcoal">
                              {option.title}
                            </p>
                            <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-semibold text-charcoal">
                              {option.levelText}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-charcoal/70 a11y-muted">
                            {option.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

          {/* Resultados: Top 3 Multimarca */}
          {activeTab === 'quiz' &&
            !productsQuery.loading &&
            !productsQuery.error &&
            quiz.isCompleted && (
              <section
                aria-label="Tus 3 recomendaciones ideales"
                className="space-y-4 bg-ivory/45 p-3.5"
              >
            <div className="flex items-center justify-between rounded-2xl border border-gold/40 bg-gradient-to-r from-pure to-sand/60 px-4 py-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
                  Tu selección personalizada
                </p>
                <p className="font-serif text-xl font-semibold text-charcoal">
                  Top 3 para vos
                </p>
              </div>
              <button
                type="button"
                onClick={quiz.reset}
                className="inline-flex items-center gap-1.5 rounded-full border border-sand-deep bg-pure px-3.5 py-1.5 text-xs font-semibold text-charcoal hover:bg-sand/60 a11y-surface"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Repetir quiz</span>
              </button>
            </div>

            <div className="space-y-3.5">
              {quiz.recommendations.map((rec) => {
                const { product } = rec;
                const defaultVariant = getDefaultVariant(product, onlyImmediateStock);
                const multipleVariants = hasMultipleVariants(product);
                const isImmediate = defaultVariant.immediate_stock > 0;
                const isAdded = addedProductId === product.id;

                return (
                  <article
                    key={product.id}
                    className={`overflow-hidden rounded-3xl border bg-pure p-4 shadow-boutique space-y-3 a11y-surface ${
                      rec.rank === 1 ? 'border-gold' : 'border-sand-deep'
                    }`}
                  >
                    {/* Banda de ranking y % de afinidad */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          rec.rank === 1
                            ? 'bg-gold text-pure'
                            : 'bg-sand text-charcoal'
                        }`}
                      >
                        {RANK_LABELS[rec.rank]}
                      </span>
                      <span className="rounded-full bg-sage/15 px-2.5 py-1 text-xs font-bold text-sage a11y-price">
                        {rec.matchPercentage}% afinidad
                      </span>
                    </div>

                    {/* Cabecera del producto */}
                    <div className="flex gap-3.5">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-sand bg-ivory"
                      >
                        <img
                          src={getVariantImageUrl(product, defaultVariant)}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-sand/75 px-2.5 py-0.5 text-[10px] font-semibold text-charcoal">
                            {product.brand.name}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              isImmediate
                                ? 'bg-sage text-pure'
                                : 'bg-sand/60 text-charcoal'
                            }`}
                          >
                            {isImmediate ? 'Entrega Inmediata' : 'Por Pedido'}
                          </span>
                        </div>

                        <h2 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-charcoal">
                          {product.name}
                        </h2>

                        <div className="mt-1.5 flex items-baseline gap-2">
                          {defaultVariant.compare_at_price &&
                            defaultVariant.compare_at_price > defaultVariant.price && (
                              <span className="text-xs text-charcoal/45 line-through a11y-muted">
                                {formatArsPrice(defaultVariant.compare_at_price)}
                              </span>
                            )}
                          <span className="text-base font-bold text-sage a11y-price">
                            {formatArsPrice(defaultVariant.price)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Por qué te lo recomendamos */}
                    <div className="rounded-2xl bg-ivory px-3.5 py-2.5 border border-sand space-y-1.5">
                      <p className="text-[11px] font-semibold text-gold">
                        Por qué coincide con vos:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {rec.reasons.map((reason) => (
                          <span
                            key={reason}
                            className="rounded-full border border-sand-deep bg-pure px-2.5 py-0.5 text-[11px] font-medium text-charcoal"
                          >
                            {reason}
                          </span>
                        ))}
                      </div>
                      {product.sensory_profile?.similar_to_text && (
                        <p className="pt-0.5 text-xs italic text-charcoal/75 a11y-muted">
                          “{product.sensory_profile.similar_to_text}”
                        </p>
                      )}
                    </div>

                    {/* Acciones */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="rounded-full border border-sand-deep bg-ivory py-2.5 text-xs font-semibold text-charcoal hover:bg-sand/60 transition-colors a11y-surface"
                      >
                        Tarjeta Sensorial
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickAddFromResult(product)}
                        className={`flex items-center justify-center gap-1 rounded-full py-2.5 text-xs font-semibold transition-colors ${
                          isAdded
                            ? 'bg-sage text-pure'
                            : 'bg-rose text-pure hover:bg-rose-hover a11y-cta'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Agregado</span>
                          </>
                        ) : multipleVariants ? (
                          <span>Elegir variante</span>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            <span>Agregar</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Puente natural hacia el Chat con el contexto del Quiz */}
            <div className="rounded-2xl border border-gold/45 bg-gradient-to-br from-pure via-ivory to-sand/55 p-4 text-center shadow-boutique a11y-surface">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
                <MessageCircle className="h-3.5 w-3.5" />
                <span>¿Te quedó alguna duda?</span>
              </p>
              <p className="mt-1 font-serif text-xl font-semibold text-charcoal">
                Charlá con Lilen sobre estas opciones
              </p>
              <p className="mt-1 text-xs text-charcoal/70 a11y-muted">
                Compará duración, notas o pedí alternativas según tu presupuesto sin volver a explicar nada.
              </p>
              <button
                type="button"
                onClick={handleOpenChatWithQuizResults}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-rose px-5 py-2.5 text-xs font-semibold text-pure hover:bg-rose-hover transition-colors a11y-cta"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Consultar en el Chat</span>
              </button>
            </div>

            {/* Invitación a Armador de Combos */}
            <div className="rounded-2xl border border-sand-deep bg-gradient-to-br from-pure to-rose/10 p-4 text-center a11y-surface">
              <p className="font-serif text-lg font-semibold text-charcoal">
                ¿Querés convertir tu elegido en un regalo?
              </p>
              <p className="mt-1 text-xs text-charcoal/70 a11y-muted">
                Sumá un complemento y presentación boutique con ahorro automático.
              </p>
                <Link
                  to="/combos"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-charcoal px-5 py-2 text-xs font-semibold text-pure hover:opacity-90"
                >
                  <Gift className="h-3.5 w-3.5" />
                  <span>Ir al Armador de Combos</span>
                </Link>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Bottom Sheet con Tarjeta Sensorial y variantes */}
      <ProductDetailBottomSheet
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        source="advisor_quiz_sheet"
      />
    </div>
  );
}

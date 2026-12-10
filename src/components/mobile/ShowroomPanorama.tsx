import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { trackEvent } from '@/services/analyticsService';
import type { Brand, Cycle } from '@/types';

// Proporción exacta 3:1 de /images/puertas.webp (3456 x 1152) -> 960 x 320 px (~2.5x–2.7x ancho móvil)
const PANORAMA_WIDTH = 960;
const PANORAMA_HEIGHT = 320;
const DEFAULT_PANORAMA_URL = '/images/puertas.webp';
const DRAG_CLICK_THRESHOLD_PX = 6;

export interface BrandPanoramaStats {
  total: number;
  immediate: number;
}

interface ShowroomPanoramaProps {
  brands: Brand[];
  cycleByBrandId: Map<string, Cycle>;
  statsByBrandId: Map<string, BrandPanoramaStats>;
  onlyImmediateStock: boolean;
  panoramaImageUrl?: string | null;
}

interface PositionedBrand {
  brand: Brand;
  xPercent: number;
  yPercent: number;
}

function resolveBrandHotspots(brands: Brand[]): PositionedBrand[] {
  const count = Math.max(1, brands.length);
  return brands
    .map((brand, index) => {
      const fallbackX = Math.round(((index + 0.5) / count) * 1000) / 10;
      return {
        brand,
        xPercent: typeof brand.hotspot_x === 'number' ? brand.hotspot_x : fallbackX,
        yPercent: typeof brand.hotspot_y === 'number' ? brand.hotspot_y : 50,
      };
    })
    // Orden espacial izquierda -> derecha (y arriba -> abajo si comparten nicho)
    .sort((a, b) => a.xPercent - b.xPercent || a.yPercent - b.yPercent);
}

function getTargetScrollLeft(xPercent: number, viewportWidth: number): number {
  const targetCenterPx = (xPercent / 100) * PANORAMA_WIDTH;
  const maxScroll = Math.max(0, PANORAMA_WIDTH - viewportWidth);
  return Math.max(0, Math.min(maxScroll, targetCenterPx - viewportWidth / 2));
}

export function ShowroomPanorama({
  brands,
  cycleByBrandId,
  statsByBrandId,
  onlyImmediateStock,
  panoramaImageUrl,
}: ShowroomPanoramaProps) {
  const navigate = useNavigate();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const didInitialCenterRef = useRef(false);
  const didMicroPanRef = useRef(false);
  const microPanRafRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const programmaticTimerRef = useRef<number | null>(null);

  // Estado para drag-to-scroll exclusivo de mouse en PC (en touch usa 100% scroll nativo)
  const mouseDragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });

  const positionedBrands = useMemo(() => resolveBrandHotspots(brands), [brands]);

  // Marca principal para iniciar centrados (Natura, o la primera activa si no estuviera)
  const initialFocusBrand = useMemo(() => {
    return (
      positionedBrands.find((entry) => entry.brand.slug === 'natura') ??
      positionedBrands[0] ??
      null
    );
  }, [positionedBrands]);

  const [focusedBrandId, setFocusedBrandId] = useState<string | null>(
    () => initialFocusBrand?.brand.id ?? null,
  );
  const [showOnboardingHint, setShowOnboardingHint] = useState(true);
  const [isDraggingMouse, setIsDraggingMouse] = useState(false);

  // Mantener focusedBrandId válido si cambia el listado de marcas
  useEffect(() => {
    if (!focusedBrandId && initialFocusBrand) {
      setFocusedBrandId(initialFocusBrand.brand.id);
    }
  }, [focusedBrandId, initialFocusBrand]);

  const cancelMicroPan = useCallback(() => {
    if (microPanRafRef.current !== null) {
      window.cancelAnimationFrame(microPanRafRef.current);
      microPanRafRef.current = null;
    }
    isProgrammaticScrollRef.current = false;
  }, []);

  const dismissOnboarding = useCallback(() => {
    cancelMicroPan();
    didMicroPanRef.current = true;
    setShowOnboardingHint(false);
  }, [cancelMicroPan]);

  // Centrado inicial inmediato en Natura sin saltos visuales
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !initialFocusBrand || didInitialCenterRef.current) return;

    scroller.scrollLeft = getTargetScrollLeft(
      initialFocusBrand.xPercent,
      scroller.clientWidth,
    );
    didInitialCenterRef.current = true;
  }, [initialFocusBrand]);

  // Micro-paneo suave de ~1s justo cuando la escena entra en pantalla (respetando prefers-reduced-motion)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const scroller = scrollerRef.current;
    if (!wrapper || !scroller || !initialFocusBrand || didMicroPanRef.current) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let startDelayTimer: number | null = null;

    const startMicroPan = () => {
      if (didMicroPanRef.current) return;
      didMicroPanRef.current = true;

      const baseScrollLeft = scroller.scrollLeft;
      const maxScroll = Math.max(0, PANORAMA_WIDTH - scroller.clientWidth);
      const panOffset = Math.min(68, maxScroll - baseScrollLeft);
      if (panOffset < 12) return;

      const durationMs = 1050;
      startDelayTimer = window.setTimeout(() => {
        const startTime = performance.now();
        isProgrammaticScrollRef.current = true;

        const step = (now: number) => {
          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / durationMs);
          const wave = Math.sin(progress * Math.PI);
          scroller.scrollLeft = baseScrollLeft + panOffset * wave;

          if (progress < 1) {
            microPanRafRef.current = window.requestAnimationFrame(step);
          } else {
            scroller.scrollLeft = baseScrollLeft;
            microPanRafRef.current = null;
            // Liberar la bandera tras el último evento scroll asincrónico del navegador
            if (programmaticTimerRef.current !== null) {
              window.clearTimeout(programmaticTimerRef.current);
            }
            programmaticTimerRef.current = window.setTimeout(() => {
              isProgrammaticScrollRef.current = false;
            }, 120);
          }
        };

        microPanRafRef.current = window.requestAnimationFrame(step);
      }, 280);
    };

    if (typeof IntersectionObserver === 'undefined') {
      startMicroPan();
      return () => {
        if (startDelayTimer !== null) window.clearTimeout(startDelayTimer);
        cancelMicroPan();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          startMicroPan();
        }
      },
      { threshold: 0.45 },
    );

    observer.observe(wrapper);

    return () => {
      observer.disconnect();
      if (startDelayTimer !== null) window.clearTimeout(startDelayTimer);
      cancelMicroPan();
    };
  }, [initialFocusBrand, cancelMicroPan]);

  // Listener passive + rAF para detectar marca enfocada y ocultar hint tras scroll manual
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const handleScroll = () => {
      if (isProgrammaticScrollRef.current) return;
      setShowOnboardingHint(false);

      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        const viewportCenterPercent =
          ((scroller.scrollLeft + scroller.clientWidth / 2) / PANORAMA_WIDTH) * 100;

        setFocusedBrandId((currentId) => {
          const currentEntry = positionedBrands.find(
            (entry) => entry.brand.id === currentId,
          );
          let closest = positionedBrands[0];
          let minDist = Infinity;

          for (const entry of positionedBrands) {
            const dist = Math.abs(entry.xPercent - viewportCenterPercent);
            if (dist < minDist) {
              minDist = dist;
              closest = entry;
            }
          }

          if (
            currentEntry &&
            Math.abs(currentEntry.xPercent - closest.xPercent) < 0.5
          ) {
            return currentId;
          }

          return closest?.brand.id ?? currentId;
        });
      });
    };

    scroller.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', handleScroll);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }
    };
  }, [positionedBrands]);

  // Handlers de arrastre SOLO para mouse en escritorio (touch usa scroll nativo 60 FPS)
  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') {
      dismissOnboarding();
      return;
    }

    if (event.pointerType !== 'mouse' || event.button !== 0) return;

    const scroller = scrollerRef.current;
    if (!scroller) return;

    cancelMicroPan();
    didMicroPanRef.current = true;
    mouseDragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: scroller.scrollLeft,
      didDrag: false,
    };
    setIsDraggingMouse(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = mouseDragRef.current;
    if (!drag.active || event.pointerType !== 'mouse') return;

    const scroller = scrollerRef.current;
    if (!scroller) return;

    const deltaX = event.clientX - drag.startX;
    if (!drag.didDrag && Math.abs(deltaX) >= DRAG_CLICK_THRESHOLD_PX) {
      drag.didDrag = true;
      setShowOnboardingHint(false);
    }

    if (drag.didDrag) {
      scroller.scrollLeft = drag.startScrollLeft - deltaX;
    }
  };

  const endMouseDrag = () => {
    if (!mouseDragRef.current.active) return;
    mouseDragRef.current.active = false;
    setIsDraggingMouse(false);
    // Limpiar bandera didDrag en el siguiente tick tras evaluar posible click
    window.setTimeout(() => {
      mouseDragRef.current.didDrag = false;
    }, 0);
  };

  const handleHotspotClick = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    brand: Brand,
  ) => {
    if (mouseDragRef.current.didDrag) {
      event.preventDefault();
      return;
    }
    dismissOnboarding();
    void trackEvent({
      event_type: 'view_brand',
      brand_id: brand.id,
      metadata: {
        brand_slug: brand.slug,
        source: 'panorama_hotspot',
      },
    });
  };

  const handleQuickChipClick = (entry: PositionedBrand) => {
    dismissOnboarding();
    const isAlreadyFocused = focusedBrandId === entry.brand.id;

    if (isAlreadyFocused) {
      void trackEvent({
        event_type: 'view_brand',
        brand_id: entry.brand.id,
        metadata: {
          brand_slug: entry.brand.slug,
          source: 'panorama_quick_chip',
        },
      });
      navigate(`/marca/${entry.brand.slug}`);
      return;
    }

    setFocusedBrandId(entry.brand.id);
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const targetLeft = getTargetScrollLeft(entry.xPercent, scroller.clientWidth);
    isProgrammaticScrollRef.current = true;
    scroller.scrollTo({ left: targetLeft, behavior: 'smooth' });

    if (programmaticTimerRef.current !== null) {
      window.clearTimeout(programmaticTimerRef.current);
    }
    programmaticTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 550);
  };

  const resolvedImageUrl = panoramaImageUrl || DEFAULT_PANORAMA_URL;

  return (
    <div ref={wrapperRef} className="space-y-2.5">
      {/* Marco del visor panorámico */}
      <div className="relative overflow-hidden rounded-3xl border border-sand-deep bg-sand/40 shadow-boutique a11y-surface">
        {/* Contenedor deslizable nativo en touch + drag con mouse en PC (cero backdrop-filter) */}
        <div
          ref={scrollerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endMouseDrag}
          onPointerCancel={endMouseDrag}
          onPointerLeave={endMouseDrag}
          onWheel={dismissOnboarding}
          aria-label="Recorrido panorámico de puertas del showroom"
          className={`relative h-[320px] w-full overflow-x-auto overflow-y-hidden overscroll-x-contain no-scrollbar ${
            isDraggingMouse ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div
            className="relative shrink-0 select-none"
            style={{ width: `${PANORAMA_WIDTH}px`, height: `${PANORAMA_HEIGHT}px` }}
          >
            {/* Imagen panorámica única en WebP con dimensiones explícitas (cero CLS) */}
            <img
              src={resolvedImageUrl}
              alt="Interior boutique del Showroom de Lilen con estanterías de marcas"
              width={PANORAMA_WIDTH}
              height={PANORAMA_HEIGHT}
              decoding="async"
              fetchPriority="high"
              draggable={false}
              className="block h-full w-full object-cover"
            />

            {/* Veladura cálida muy sutil para contraste sin blur */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-charcoal/10 via-transparent to-charcoal/20"
            />

            {/* Hotspots posicionados estrictamente en % */}
            {positionedBrands.map(({ brand, xPercent, yPercent }) => {
              const activeCycle = cycleByBrandId.get(brand.id);
              const stats = statsByBrandId.get(brand.id);
              const immediateCount = stats?.immediate ?? 0;
              const isFocused = focusedBrandId === brand.id;

              const miniBadgeText = onlyImmediateStock
                ? immediateCount > 0
                  ? `${immediateCount} hoy`
                  : 'Por pedido'
                : activeCycle?.name ?? null;

              return (
                <div
                  key={brand.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${xPercent}%`, top: `${yPercent}%` }}
                >
                  <Link
                    to={`/marca/${brand.slug}`}
                    draggable={false}
                    onClick={(event) => handleHotspotClick(event, brand)}
                    aria-label={`Ver ${brand.name}${miniBadgeText ? ` (${miniBadgeText})` : ''}`}
                    className={`group flex flex-col items-center gap-1 transition-transform duration-200 active:scale-95 ${
                      isFocused ? 'scale-[1.06]' : 'scale-100'
                    }`}
                  >
                    {/* Punto de luz con pulso 100% GPU (transform + opacity) */}
                    <span className="relative flex h-4 w-4 items-center justify-center">
                      <span
                        aria-hidden="true"
                        className="hotspot-pulse-ring absolute inset-0 rounded-full"
                        style={{ backgroundColor: brand.accent_color }}
                      />
                      <span
                        aria-hidden="true"
                        className="relative h-2.5 w-2.5 rounded-full border-[1.5px] border-pure shadow-sm"
                        style={{ backgroundColor: brand.accent_color }}
                      />
                    </span>

                    {/* Botón píldora sólido/semitransparente suave (cero blur) */}
                    <span
                      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold text-charcoal shadow-[0_6px_16px_rgba(44,42,41,0.18)] a11y-surface ${
                        isFocused
                          ? 'border-gold bg-pure ring-2 ring-gold/35'
                          : 'border-gold/50 bg-pure/95'
                      }`}
                    >
                      <span>Ver {brand.name}</span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-rose" />
                    </span>

                    {/* Mini badge opcional de ciclo / stock hoy */}
                    {miniBadgeText && (
                      <span
                        className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs ${
                          onlyImmediateStock && immediateCount > 0
                            ? 'bg-sage text-pure'
                            : 'bg-ivory/95 text-charcoal border border-sand-deep'
                        }`}
                      >
                        {miniBadgeText}
                      </span>
                    )}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* Píldora discreta de Onboarding (sin blur; fade-out GPU con opacity + transform) */}
        <div
          aria-hidden={!showOnboardingHint}
          className={`pointer-events-none absolute inset-x-3 bottom-3 flex justify-center transition-[opacity,transform] duration-300 ${
            showOnboardingHint
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-2'
          }`}
        >
          <span className="rounded-full border border-gold/70 bg-charcoal/90 px-3.5 py-1.5 text-[11px] font-semibold text-pure shadow-md">
            ← Deslizá para recorrer el showroom →
          </span>
        </div>
      </div>

      {/* Barra de salto rápido (Accesibilidad +50) */}
      <div className="space-y-1">
        <div
          role="group"
          aria-label="Salto rápido a estanterías por marca"
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar"
        >
          {positionedBrands.map((entry) => {
            const isFocused = focusedBrandId === entry.brand.id;
            return (
              <button
                key={entry.brand.id}
                type="button"
                onClick={() => handleQuickChipClick(entry)}
                aria-pressed={isFocused}
                aria-label={
                  isFocused
                    ? `Entrar a ${entry.brand.name}`
                    : `Enfocar estantería de ${entry.brand.name}`
                }
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-transform active:scale-95 ${
                  isFocused
                    ? 'bg-rose text-pure shadow-xs a11y-cta'
                    : 'border border-sand-deep bg-pure text-charcoal hover:bg-sand/60 a11y-surface'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: isFocused ? '#FFFFFF' : entry.brand.accent_color,
                  }}
                />
                <span>{entry.brand.name}</span>
                {isFocused && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
        <p className="px-1 text-[11px] text-charcoal/65 a11y-muted">
          Tocá una marca para enfocar su estantería · Tocá de nuevo para entrar.
        </p>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { trackEvent } from '@/services/analyticsService';
import type { Brand, Cycle } from '@/types';

const DEFAULT_AMBIENT_URL = '/images/showroom-ambient.jpg';
const DOOR_OPEN_DELAY_MS = 230;

interface ShowroomDoorsSectionProps {
  brands: Brand[];
  cycleByBrandId: Map<string, Cycle>;
  ambientImageUrl?: string | null;
  topSlot?: ReactNode;
}

export function ShowroomDoorsSection({
  brands,
  cycleByBrandId,
  ambientImageUrl,
  topSlot,
}: ShowroomDoorsSectionProps) {
  const navigate = useNavigate();
  const [openingBrandId, setOpeningBrandId] = useState<string | null>(null);
  const navTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  const handleOpenDoor = (brand: Brand) => {
    if (openingBrandId) return;

    void trackEvent({
      event_type: 'view_brand',
      brand_id: brand.id,
      metadata: {
        brand_slug: brand.slug,
        source: 'artisanal_door',
      },
    });

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      navigate(`/marca/${brand.slug}`);
      return;
    }

    setOpeningBrandId(brand.id);
    navTimerRef.current = window.setTimeout(() => {
      navigate(`/marca/${brand.slug}`);
    }, DOOR_OPEN_DELAY_MS);
  };

  const resolvedBgUrl = ambientImageUrl || DEFAULT_AMBIENT_URL;

  return (
    <section
      aria-labelledby="showroom-brands-heading"
      className="relative -mx-4 -mt-4 overflow-hidden bg-[#EFE6DA]"
    >
      {/* Imagen estática vertical de fondo full-bleed (de borde a borde, desde contador hasta última puerta) */}
      <img
        src={resolvedBgUrl}
        alt=""
        aria-hidden="true"
        width={860}
        height={1147}
        decoding="async"
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
      />

      {/* Veladura cálida sutil para profundidad y legibilidad (cero blur pesado) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2C2A29]/16 via-[#FAF8F5]/10 to-[#2C2A29]/22"
      />

      {/* Atmósfera de iluminación cálida respirando lentamente (100% GPU: opacity) */}
      <div
        aria-hidden="true"
        className="ambient-light-breathe pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 78% 40% at 50% 12%, rgba(255, 241, 212, 0.56) 0%, rgba(255, 241, 212, 0) 72%)',
        }}
      />

      {/* Contenido inmersivo sobre el fondo ambiental */}
      <div className="relative z-10 px-4 pt-3.5 pb-16">
        {/* Placa de atelier con reloj integrada al friso superior del muro */}
        {topSlot && <div className="mb-4">{topSlot}</div>}

        {/* Encabezado editorial delicado sin píldora redundante */}
        <div className="mb-4 flex items-center justify-center gap-2.5 text-center">
          <span
            aria-hidden="true"
            className="h-px flex-1 max-w-[44px] bg-gradient-to-r from-transparent to-[#B69B66]/75"
          />
          <h1
            id="showroom-brands-heading"
            className="font-serif text-[1.42rem] font-semibold leading-tight text-charcoal drop-shadow-[0_1px_1px_rgba(255,255,255,0.88)]"
          >
            Tocá una puerta para entrar
          </h1>
          <span
            aria-hidden="true"
            className="h-px flex-1 max-w-[44px] bg-gradient-to-l from-transparent to-[#B69B66]/75"
          />
        </div>

        {/* Grilla simétrica 2 x 3 de las 6 puertas artesanales */}
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-4">
          {brands.map((brand, index) => {
            const activeCycle = cycleByBrandId.get(brand.id);
            const isOpening = openingBrandId === brand.id;

            return (
              <div
                key={brand.id}
                className="door-enter flex flex-col items-center"
                style={{ animationDelay: `${index * 65}ms` }}
              >
                {/* Aplique de luz de galería sobre el arco */}
                <div
                  aria-hidden="true"
                  className="relative mb-1 flex flex-col items-center"
                >
                  <span className="h-1.5 w-6 rounded-full bg-gradient-to-r from-[#A58954] via-[#E8D29D] to-[#A58954] shadow-xs" />
                  <span
                    className="ambient-light-breathe -mt-0.5 h-3 w-14 rounded-full"
                    style={{
                      animationDelay: `${index * 450}ms`,
                      background:
                        'radial-gradient(ellipse at top, rgba(255, 232, 182, 0.78) 0%, rgba(255, 232, 182, 0) 75%)',
                    }}
                  />
                </div>

                {/* Marco arquitectónico fijo + perspectiva 3D para la hoja */}
                <button
                  type="button"
                  onClick={() => handleOpenDoor(brand)}
                  aria-label={`Abrir puerta de ${brand.name}${
                    activeCycle ? ` (${activeCycle.name})` : ''
                  }`}
                  className="door-frame-perspective group relative -mt-2.5 block w-full text-center focus-visible:outline-none"
                >
                  {/* Jamba / marco exterior fijo en arco */}
                  <div className="relative h-[142px] w-full rounded-t-[999px] rounded-b-xl border border-[#B69B66]/70 bg-gradient-to-b from-[#9E814F]/35 to-[#6E5631]/40 p-[3px] shadow-[0_10px_22px_-8px_rgba(44,42,41,0.34)] transition-transform duration-150 group-active:scale-[0.985]">
                    {/* Interior cálido iluminado que se revela al abrir la hoja */}
                    <div
                      aria-hidden="true"
                      className={`absolute inset-[3px] rounded-t-[999px] rounded-b-[9px] bg-gradient-to-b from-[#FFF4D6] via-[#F2D59B] to-[#D9B16C] transition-opacity duration-200 ${
                        isOpening ? 'opacity-100' : 'opacity-70'
                      }`}
                    />

                    {/* Hoja artesanal de la puerta (gira suavemente al tocar) */}
                    <div
                      className={`door-leaf relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-t-[999px] rounded-b-[9px] border border-[#D4BC8B]/80 bg-gradient-to-b from-[#FFFDF9]/95 via-[#FAF5ED]/92 to-[#EFE5D7]/95 px-2.5 pt-4 pb-3 ${
                        isOpening ? 'door-leaf-open' : ''
                      }`}
                    >
                      {/* Filete interior tallado estilo carpintería boutique */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[5px] rounded-t-[999px] rounded-b-[6px] border border-[#B69B66]/30"
                      />

                      {/* División decorativa inferior de cuarterón de puerta */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-3 bottom-8 h-px bg-[#B69B66]/25"
                      />

                      {/* Pomo / picaporte artesanal dorado al costado derecho */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[57%] right-2 flex flex-col items-center"
                      >
                        <span className="h-3.5 w-1.5 rounded-full border border-[#8E713B]/40 bg-gradient-to-b from-[#F5E4B8] via-[#C6A667] to-[#8F723B] shadow-xs" />
                        <span className="-mt-2.5 h-2 w-2 rounded-full bg-gradient-to-br from-[#FFF1CC] via-[#D2B272] to-[#8C6E36] shadow-[0_1px_2px_rgba(44,42,41,0.35)]" />
                      </span>

                      {/* Emblema / gema del color de la marca arriba del arco */}
                      <span
                        aria-hidden="true"
                        className="relative flex h-5 w-5 items-center justify-center rounded-full border border-gold/45 bg-pure/90 shadow-xs"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: brand.accent_color }}
                        />
                      </span>

                      {/* Nombre de la marca */}
                      <div className="relative px-1.5">
                        <span className="block font-serif text-[1.12rem] font-semibold leading-[1.12] text-charcoal">
                          {brand.name}
                        </span>
                      </div>

                      {/* Pie de puerta: ciclo vigente o acceso limpio */}
                      <span className="relative inline-flex items-center gap-0.5 text-[10px] font-semibold tracking-wide text-[#8C703B] a11y-muted">
                        <span className="truncate">
                          {activeCycle ? activeCycle.name : 'Ingresar'}
                        </span>
                        <ChevronRight className="h-3 w-3 shrink-0 text-rose" />
                      </span>
                    </div>
                  </div>

                  {/* Umbral fino dorado bajo la puerta */}
                  <span
                    aria-hidden="true"
                    className="mx-auto mt-0.5 block h-1 w-[92%] rounded-full bg-gradient-to-r from-transparent via-[#B69B66]/55 to-transparent"
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transición orgánica suave hacia el fondo marfil de las secciones inferiores */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-gradient-to-b from-transparent to-ivory"
      />
    </section>
  );
}

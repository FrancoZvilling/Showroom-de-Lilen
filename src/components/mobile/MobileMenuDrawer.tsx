import {
  Eye,
  Gift,
  Heart,
  Package,
  Sparkles,
  Store,
  Tag,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePreferencesStore } from '@/store/usePreferencesStore';

interface MobileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_LINKS = [
  { label: 'Perfumería', to: '/catalogo?categoria=perfumeria', icon: Sparkles },
  { label: 'Skincare', to: '/catalogo?categoria=skincare', icon: Heart },
  { label: 'Maquillaje', to: '/catalogo?categoria=maquillaje', icon: Sparkles },
  { label: 'Cuerpo e Hidratación', to: '/catalogo?categoria=cuerpo', icon: Heart },
  { label: 'Regalos & Presentación', to: '/catalogo?categoria=regalos', icon: Gift },
  { label: 'Ofertas de Ciclo', to: '/catalogo?ofertas=1', icon: Tag },
];

export function MobileMenuDrawer({ isOpen, onClose }: MobileMenuDrawerProps) {
  const a11yEnhanced = usePreferencesStore((state) => state.a11yEnhanced);
  const toggleA11yEnhanced = usePreferencesStore((state) => state.toggleA11yEnhanced);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Menú principal de Showroom de Lilen"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Cerrar menú"
        onClick={onClose}
        className="fixed inset-0 bg-charcoal/40 backdrop-blur-[2px] transition-opacity"
      />

      {/* Contenedor alineado al marco mobile */}
      <div className="relative flex w-full max-w-[430px] pointer-events-none">
        <aside className="pointer-events-auto relative z-10 flex h-dvh w-[84%] max-w-[330px] flex-col bg-ivory shadow-boutique-lg border-r border-sand-deep">
          {/* Cabecera del menú */}
          <div className="flex items-center justify-between border-b border-sand px-5 py-4">
            <div>
              <p className="font-script text-2xl leading-none text-gold">
                Showroom de Lilen
              </p>
              <p className="mt-1 text-xs text-charcoal/65 a11y-muted">
                Explorá por necesidad o herramienta
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar menú"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-sand/70 text-charcoal hover:bg-sand transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Contenido scrollable */}
          <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
            <div>
              <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                Categorías transversales
              </p>
              <ul className="mt-2 space-y-1">
                {CATEGORY_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={onClose}
                        className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-charcoal hover:bg-sand/60 active:bg-sand transition-colors"
                      >
                        <Icon className="h-4 w-4 text-rose shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border-t border-sand pt-4">
              <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                Experiencias del Showroom
              </p>
              <ul className="mt-2 space-y-1">
                <li>
                  <Link
                    to="/marcas"
                    onClick={onClose}
                    className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-charcoal hover:bg-sand/60 transition-colors"
                  >
                    <Store className="h-4 w-4 text-gold shrink-0" />
                    <span>Puertas por Marca</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/asesor"
                    onClick={onClose}
                    className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-charcoal hover:bg-sand/60 transition-colors"
                  >
                    <Sparkles className="h-4 w-4 text-gold shrink-0" />
                    <span>Asesor Virtual (Quiz)</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/combos"
                    onClick={onClose}
                    className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-charcoal hover:bg-sand/60 transition-colors"
                  >
                    <Package className="h-4 w-4 text-gold shrink-0" />
                    <span>Armador de Combos & Regalos</span>
                  </Link>
                </li>
              </ul>
            </div>
          </nav>

          {/* Pie con toggle de accesibilidad */}
          <div className="border-t border-sand bg-pure/80 p-4">
            <button
              type="button"
              onClick={toggleA11yEnhanced}
              aria-pressed={a11yEnhanced}
              className="flex w-full items-center justify-between rounded-2xl border border-sand-deep bg-ivory px-3.5 py-3 text-left transition-colors hover:bg-sand/40 a11y-surface"
            >
              <div className="flex items-center gap-2.5">
                <Eye className="h-4 w-4 text-sage shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-charcoal">
                    Lectura cómoda
                  </p>
                  <p className="text-[11px] text-charcoal/70 a11y-muted">
                    Texto grande y mayor contraste
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  a11yEnhanced
                    ? 'bg-sage text-pure'
                    : 'bg-sand text-charcoal/80'
                }`}
              >
                {a11yEnhanced ? 'Activo' : 'Off'}
              </span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

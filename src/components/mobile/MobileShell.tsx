import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  Home,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CartDrawer } from '@/components/mobile/CartDrawer';
import { MobileMenuDrawer } from '@/components/mobile/MobileMenuDrawer';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { calculateCartSummary, useCartStore } from '@/store/useCartStore';
import { usePreferencesStore } from '@/store/usePreferencesStore';

interface MobileShellProps {
  children: ReactNode;
}

export function MobileShell({ children }: MobileShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') ?? '');

  const a11yEnhanced = usePreferencesStore((state) => state.a11yEnhanced);
  const toggleA11yEnhanced = usePreferencesStore((state) => state.toggleA11yEnhanced);

  const items = useCartStore((state) => state.items);
  const appliedComboDiscounts = useCartStore((state) => state.appliedComboDiscounts);
  const isCartOpen = useCartStore((state) => state.isOpen);
  const openCart = useCartStore((state) => state.openCart);

  const { settings } = useStoreSettings();
  const cartSummary = calculateCartSummary(items, appliedComboDiscounts);

  // Sincronizar el input con el parámetro ?q= al navegar
  useEffect(() => {
    setSearchTerm(searchParams.get('q') ?? '');
  }, [searchParams]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed.length === 0) {
      navigate('/catalogo');
      return;
    }
    navigate(`/catalogo?q=${encodeURIComponent(trimmed)}`);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    if (location.pathname === '/catalogo') {
      navigate('/catalogo');
    }
  };

  const whatsappPhone = settings?.whatsapp_phone ?? '5491155550199';
  const whatsappHref = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
    'Hola Lilen! Estaba recorriendo el Showroom y quería hacerte una consulta.',
  )}`;
  const hideFloatingWhatsApp =
    location.pathname === '/asesor' && searchParams.get('modo') === 'chat';

  const isRouteActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-dvh w-full bg-[#ECE6DE] flex justify-center">
      {/* Marco mobile-first centrado en pantallas grandes */}
      <div className="relative flex min-h-dvh w-full max-w-[430px] flex-col bg-ivory text-charcoal shadow-boutique-lg">
        {/* Header Global + Buscador */}
        <header className="sticky top-0 z-30 border-b border-sand bg-ivory/95 backdrop-blur-md">
          <div className="flex items-center justify-between px-3.5 pt-3 pb-2">
            {/* Menú hamburguesa */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menú de categorías"
              className="flex h-11 w-11 items-center justify-center rounded-full text-charcoal hover:bg-sand/60 active:bg-sand transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Logo centrado */}
            <Link
              to="/"
              aria-label="Ir al inicio de Showroom de Lilen"
              className="flex flex-col items-center px-1 text-center"
            >
              <span className="font-script text-[1.75rem] leading-none text-gold drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                Showroom de Lilen
              </span>
            </Link>

            {/* Acciones derechas: Accesibilidad + Carrito */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleA11yEnhanced}
                aria-pressed={a11yEnhanced}
                aria-label={
                  a11yEnhanced
                    ? 'Desactivar texto grande y alto contraste'
                    : 'Activar texto grande y alto contraste'
                }
                title="Texto grande y alto contraste"
                className={`flex h-10 min-w-10 items-center justify-center rounded-full border px-2 text-xs font-bold tracking-tight transition-colors ${
                  a11yEnhanced
                    ? 'border-sage bg-sage text-pure'
                    : 'border-sand-deep bg-pure text-charcoal hover:bg-sand/50'
                }`}
              >
                Aa
              </button>

              <button
                type="button"
                onClick={openCart}
                aria-label={`Abrir Mi Carrito (${cartSummary.totalItems} productos)`}
                className="relative flex h-11 w-11 items-center justify-center rounded-full text-charcoal hover:bg-sand/60 active:bg-sand transition-colors"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartSummary.totalItems > 0 && (
                  <span className="absolute top-1.5 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose px-1 text-[10px] font-bold text-pure a11y-cta">
                    {cartSummary.totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Buscador global tipo píldora */}
          <form onSubmit={handleSearchSubmit} className="px-4 pb-3">
            <div className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-charcoal/55 a11y-muted"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Buscar marcas, productos..."
                aria-label="Buscar marcas o productos"
                className="w-full rounded-full border border-sand-deep bg-pure py-2.5 pl-10 pr-9 text-sm text-charcoal placeholder:text-charcoal/50 shadow-[0_2px_10px_rgba(44,42,41,0.04)] focus:border-gold focus:outline-none a11y-surface"
              />
              {searchTerm.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 flex h-7 w-7 items-center justify-center rounded-full text-charcoal/60 hover:bg-sand/60"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </form>
        </header>

        {/* Contenido principal */}
        <main className="flex-1 px-4 pt-4 pb-28">{children}</main>

        {/* Botón flotante de WhatsApp sobre esquina inferior derecha (oculto dentro del Chat con Lilen) */}
        {!hideFloatingWhatsApp && (
          <div className="pointer-events-none fixed bottom-20 left-1/2 z-30 flex w-full max-w-[430px] -translate-x-1/2 justify-end px-4">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Consultar por WhatsApp con Showroom de Lilen"
              className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage text-pure shadow-boutique-lg transition-transform hover:scale-105 active:scale-95"
            >
              <MessageCircle className="h-6 w-6" />
            </a>
          </div>
        )}

        {/* Bottom Tab Bar fija */}
        <nav
          aria-label="Navegación principal"
          className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-sand bg-pure/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
        >
          <ul className="grid grid-cols-4">
            <li>
              <Link
                to="/"
                className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
                  isRouteActive('/')
                    ? 'text-rose font-semibold'
                    : 'text-charcoal/70 hover:text-charcoal a11y-muted'
                }`}
              >
                <Home className="h-5 w-5" />
                <span>Inicio</span>
              </Link>
            </li>

            <li>
              <Link
                to="/marcas"
                className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
                  isRouteActive('/marcas') || isRouteActive('/marca/')
                    ? 'text-rose font-semibold'
                    : 'text-charcoal/70 hover:text-charcoal a11y-muted'
                }`}
              >
                <Store className="h-5 w-5" />
                <span>Marcas</span>
              </Link>
            </li>

            <li>
              <Link
                to="/asesor"
                className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
                  isRouteActive('/asesor')
                    ? 'text-rose font-semibold'
                    : 'text-charcoal/70 hover:text-charcoal a11y-muted'
                }`}
              >
                <Sparkles className="h-5 w-5" />
                <span>Asesor Virtual</span>
              </Link>
            </li>

            <li>
              <button
                type="button"
                onClick={openCart}
                className={`relative flex w-full flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
                  isCartOpen
                    ? 'text-rose font-semibold'
                    : 'text-charcoal/70 hover:text-charcoal a11y-muted'
                }`}
              >
                <span className="relative">
                  <ShoppingBag className="h-5 w-5" />
                  {cartSummary.totalItems > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose px-1 text-[9px] font-bold text-pure a11y-cta">
                      {cartSummary.totalItems}
                    </span>
                  )}
                </span>
                <span>Mi Carrito</span>
              </button>
            </li>
          </ul>
        </nav>

        {/* Menú lateral izquierdo */}
        <MobileMenuDrawer isOpen={menuOpen} onClose={() => setMenuOpen(false)} />

        {/* Drawer lateral del carrito */}
        <CartDrawer />
      </div>
    </div>
  );
}

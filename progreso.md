# Progreso del Proyecto — Showroom de Lilen

> Última actualización: 2026-12-10

## 1. Estado Actual
* **Fase:** Fase 1A — Storefront Mobile (Pulido de UX/UI en curso)
* **Módulo / Tarea en curso:** **Escena Panorámica Interactiva de "Puertas del Showroom"** en Home Mobile (`/`) 100% completada y verificada a 60 FPS en `390x844`. Listo para continuar puliendo el resto de las secciones móviles según indique el cliente.

## 2. Completado
* [x] Definición de alcance, sistema visual, marcas y modelo de datos en `AGENTS.md`.
* [x] **Paso 1 — Setup inicial y estructura de capas:** configuración base (`package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html`, `.env.example`, `.gitignore`, Git `main`) y estructura `src/` + `supabase/migrations/`.
* [x] **Paso 2 — Tipos de dominio, catálogo mock y capa `services`:** `src/types/database.ts`, `src/mocks/catalogMock.ts` (6 marcas incluyendo Victoria's Secret, 6 ciclos, 24 productos, 34 variantes, 24 perfiles sensoriales, 3 combos), `src/services/catalogService.ts`, `src/services/analyticsService.ts` y utilidades (`placeholderArtwork.ts`, `productHelpers.ts`).
* [x] **Paso 3 — Sistema visual, stores base y Shell global mobile:** tokens `@theme`, Google Fonts, modo `.a11y-enhanced`, `src/store/usePreferencesStore.ts`, `src/store/useCartStore.ts`, `src/hooks/useStoreSettings.ts`, `src/components/mobile/MobileShell.tsx` y `MobileMenuDrawer.tsx`.
* [x] **Paso 4 — Inicio Showroom Mobile y Catálogo transversal:** `src/hooks/useCatalogData.ts`, `CycleCountdownBanner.tsx`, `AvailabilitySwitch.tsx`, `BrandDoorCard.tsx`, `ProductCard.tsx`, `HomeShowroomView.tsx`, `BrandsDirectoryView.tsx` y `CatalogView.tsx`.
* [x] **Paso 5 — Revista Interactiva por Marca y Bottom Sheet Sensorial:** `src/hooks/useBrandMagazine.ts`, `SensoryCardBlock.tsx`, `ProductDetailBottomSheet.tsx` y `BrandMagazineView.tsx` (`/marca/:slug`).
* [x] **Paso 6 — Carrito lateral, Rescate por WhatsApp y Checkout local simulado:** `src/utils/whatsappBuilder.ts`, `src/services/orderService.ts`, `src/components/mobile/CartDrawer.tsx` y `src/views/mobile/CheckoutView.tsx` (`/checkout`).
* [x] **Paso 7A — Quiz Interactivo *"Encontrá tu ideal"*:** `src/utils/quizMatcher.ts`, `src/hooks/useBeautyQuiz.ts` y `src/views/mobile/AdvisorQuizView.tsx` (`/asesor`).
* [x] **Paso 7B — Armador de Combos / Caja de Regalo:** `src/hooks/useComboBuilder.ts` y `src/views/mobile/ComboBuilderView.tsx` (`/combos`).
* [x] **Pulido Home Mobile — Escena Panorámica Interactiva ("Puertas del Showroom"):**
  * Asset WebP real optimizado en `public/images/puertas.webp` (`187.55 KB`, `3456×1152`, relación `3:1`), referenciado desde `store_settings.panorama_image_url`.
  * Tipos y animación GPU-only: `hotspot_x`/`hotspot_y` en `src/types/database.ts`, `.hotspot-pulse-ring` (`transform` + `opacity` únicamente) en `src/index.css`.
  * Componente `src/components/mobile/ShowroomPanorama.tsx` integrado en `HomeShowroomView.tsx`: lienzo fijo `960×320` centrado inicialmente en el nicho central botánico (**Natura** `50%/33%` + **Natura Brasil** `50%/67%`), las otras 4 marcas sobre sus arcos (`O Boticário` 10%, `Eudora` 30%, `Avon` 70%, `Victoria's Secret` 90%), cero `backdrop-filter: blur()`, scroll nativo libre en touch + drag-to-scroll con mouse en PC, micro-paneo activado por `IntersectionObserver` + píldora onboarding persistente hasta la primera interacción manual y barra de salto rápido accesible (+50) con flujo 2-toques. Verificado en `390x844`.

## 3. Próximos Pasos (Backlog Inmediato)
1. [ ] **Pulido continuo de Fase 1A (Mobile):** siguientes ajustes de UX/UI en Inicio u otras vistas móviles según feedback del cliente.
2. [ ] **Fase 1B — Storefront Desktop Panorámico (`>= 1024px`):** reutilizar el 100% de `/services`, `/hooks` y `/store` (pospuesto hasta terminar el pulido Mobile).
3. [ ] **Migración a Supabase (cuando el flujo web esté aprobado):** crear proyecto Supabase, generar migración SQL oficial + RLS + RPC de stock atómico + Edge Functions y activar `VITE_DATA_SOURCE=supabase`.
4. [ ] **Fase 2 — Panel de Control y Métricas:** Backoffice completo.

## 4. Decisiones Técnicas (ADRs)
* **Stack:** React 19 + Vite 8 + TypeScript 7 (estricto) + Tailwind CSS v4 (`@tailwindcss/vite`) + React Router 7 + Zustand 5 + Lucide React + `@supabase/supabase-js`.
* **Estrategia de datos en desarrollo (Local-first):** Todo el flujo corre con datos hardcodeados en `src/mocks/` consumidos **exclusivamente** vía `src/services/`, respetando 1:1 el esquema relacional de Supabase.
* **Catálogo de marcas:** 6 marcas activas: **Natura**, **Natura Brasil**, **Avon**, **O Boticário**, **Eudora** y **Victoria's Secret**.
* **Showroom Panorámico Mobile (60 FPS):** En Home (`/`), las "Puertas del Showroom" usan una imagen WebP única (`public/images/puertas.webp`, `3:1`, `187.55 KB`) sobre un lienzo fijo `960×320` con hotspots en coordenadas porcentuales (`hotspot_x`, `hotspot_y`), cero `backdrop-filter: blur()` dentro del scroll, animaciones exclusivamente GPU (`transform`, `opacity`) y barra de salto rápido (+50) de 2 toques. En esta foto de 5 nichos, **Natura** y **Natura Brasil** comparten el nicho central botánico (Opción A). La ruta `/marcas` conserva las `BrandDoorCard` como vista listado clásica.
* **Tipografía y Accesibilidad:** *Great Vibes* (logo), *Cormorant Garamond* (títulos editoriales) y *Plus Jakarta Sans* (UI/precios). Toggle `.a11y-enhanced` en `<html>` persistido en `localStorage`.
* **Variantes y Checkout:** Todo producto opera con >= 1 variante en `product_variants` (carrito indexado por `variant_id`); `orderService.ts` recalcula totales/envío gratis y prepara `cycle_id` para ítems `on_order`.

## 5. Pendientes / Bloqueos
* Definir pasarela de pagos online y credenciales de **Supabase** (`.env`) cuando se decida migrar a producción.
* Proveer fotografía real de productos/logos cuando estén listos (la escena panorámica ya usa el WebP definitivo `public/images/puertas.webp`).
* Limpieza opcional de `src/views/mobile/PlaceholderSectionView.tsx` (ya sin referencias activas).

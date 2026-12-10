# Progreso del Proyecto — Showroom de Lilen

> Última actualización: 2026-12-10

## 1. Estado Actual
* **Fase:** Fase 1A — Storefront Mobile (Pulido de UX/UI en curso)
* **Módulo / Tarea en curso:** **Pulido de Tarjeta Sensorial y Bottom Sheet de Producto** completado y verificado en `390x844`. Listo para el próximo ajuste móvil que indique el cliente.

## 2. Completado
* [x] Definición de alcance, sistema visual, marcas y modelo de datos en `AGENTS.md`.
* [x] **Paso 1 — Setup inicial y estructura de capas:** configuración base (`package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html`, `.env.example`, `.gitignore`, `vercel.json`, Git `main`) y estructura `src/` + `supabase/migrations/`.
* [x] **Paso 2 — Tipos de dominio, catálogo mock y capa `services`:** `src/types/database.ts`, `src/mocks/catalogMock.ts` (6 marcas incluyendo Victoria's Secret, 6 ciclos, 24 productos, 34 variantes, 24 perfiles sensoriales, 3 combos), `src/services/catalogService.ts`, `src/services/analyticsService.ts` y utilidades (`placeholderArtwork.ts`, `productHelpers.ts`).
* [x] **Paso 3 — Sistema visual, stores base y Shell global mobile:** tokens `@theme`, Google Fonts, modo `.a11y-enhanced`, `src/store/usePreferencesStore.ts`, `src/store/useCartStore.ts`, `src/hooks/useStoreSettings.ts`, `src/components/mobile/MobileShell.tsx` y `MobileMenuDrawer.tsx`.
* [x] **Paso 4 — Inicio Showroom Mobile y Catálogo transversal:** `src/hooks/useCatalogData.ts`, `CycleCountdownBanner.tsx`, `AvailabilitySwitch.tsx`, `BrandDoorCard.tsx`, `ProductCard.tsx`, `HomeShowroomView.tsx`, `BrandsDirectoryView.tsx` y `CatalogView.tsx`.
* [x] **Paso 5 — Revista Interactiva por Marca y Bottom Sheet Sensorial:** `src/hooks/useBrandMagazine.ts`, `SensoryCardBlock.tsx`, `ProductDetailBottomSheet.tsx` y `BrandMagazineView.tsx` (`/marca/:slug`).
* [x] **Paso 6 — Carrito lateral, Rescate por WhatsApp y Checkout local simulado:** `src/utils/whatsappBuilder.ts`, `src/services/orderService.ts`, `src/components/mobile/CartDrawer.tsx` y `src/views/mobile/CheckoutView.tsx` (`/checkout`).
* [x] **Paso 7A — Quiz Interactivo *"Encontrá tu ideal"*:** `src/utils/quizMatcher.ts`, `src/hooks/useBeautyQuiz.ts` y `src/views/mobile/AdvisorQuizView.tsx` (`/asesor`).
* [x] **Paso 7B — Armador de Combos / Caja de Regalo:** `src/hooks/useComboBuilder.ts` y `src/views/mobile/ComboBuilderView.tsx` (`/combos`).
* [x] **Pulido Home Mobile — Escena Panorámica Interactiva ("Puertas del Showroom"):**
  * Asset WebP optimizado en `public/images/puertas.webp` (`187.55 KB`, `3456×1152`, `3:1`), `hotspot_x`/`hotspot_y` en `src/types/database.ts`, `.hotspot-pulse-ring` GPU-only en `src/index.css`.
  * `src/components/mobile/ShowroomPanorama.tsx` en `HomeShowroomView.tsx`: lienzo fijo `960×320` centrado en nicho central (**Natura** `50%/33%` + **Natura Brasil** `50%/67%`), las otras 4 marcas sobre sus arcos (`O Boticário` 10%, `Eudora` 30%, `Avon` 70%, `Victoria's Secret` 90%), cero `backdrop-filter: blur()`, scroll táctil nativo + drag con mouse en PC, píldora onboarding + micro-paneo y barra de salto rápido accesible (+50).
* [x] **Pulido Asesor Virtual — Chat Boutique + Tarjetero (`/asesor`):**
  * Tipos, servicio y hook reutilizables: `src/types/advisor.ts`, `src/services/advisorChatService.ts` (motor local sobre `catalogService` + contrato listo para Edge Function `advisor-chat` con IA real) y `src/hooks/useAdvisorChat.ts`.
  * UI Boutique: `src/components/mobile/AdvisorChatPanel.tsx` integrado con **solapas estilo tarjetero boutique** (`Quiz Guiado · 4 pasos visuales` / `Chat con Lilen · Consulta libre`) debajo de `AvailabilitySwitch`, puente contextual desde el Top 3 en `src/views/mobile/AdvisorQuizView.tsx` y botón flotante de WhatsApp oculto en `/asesor?modo=chat` (`MobileShell.tsx`).
* [x] **Pulido Tarjeta Sensorial y Bottom Sheet de Producto:**
  * `src/components/mobile/SensoryCardBlock.tsx`: títulos dinámicos cálidos por categoría (`¿A qué huele?` en perfumería, `Textura y beneficios` en skincare/cuerpo y `Acabado y detalles` en maquillaje/otros) e íconos livianos de Lucide (`Flower2`, `Droplets`, `Leaf`, `Sun`, `Flame`, `Sparkles`) en cada chip de nota/ingrediente.
  * `src/components/mobile/ProductDetailBottomSheet.tsx`: badge `% OFF` en rosa viejo junto al precio final del footer, scroll fluido sin barra nativa visible (`no-scrollbar`), reset de scroll al tope (`scrollTop = 0`) al abrir cada producto, bloqueo de scroll de fondo y anclaje limpio al borde inferior en vista móvil. Verificado en `390x844` en perfumería, skincare y maquillaje.

## 3. Próximos Pasos (Backlog Inmediato)
1. [ ] **Pulido continuo de Fase 1A (Mobile):** siguientes ajustes de UX/UI en las secciones móviles según feedback del cliente.
2. [ ] **Fase 1B — Storefront Desktop Panorámico (`>= 1024px`):** reutilizar el 100% de `/services`, `/hooks` y `/store` (pospuesto hasta terminar el pulido Mobile).
3. [ ] **Migración a Supabase (cuando el flujo web esté aprobado):** crear proyecto Supabase, generar migración SQL oficial + RLS + RPC de stock atómico + Edge Functions (`checkout`, `advisor-chat` IA) y activar `VITE_DATA_SOURCE=supabase`.
4. [ ] **Fase 2 — Panel de Control y Métricas:** Backoffice completo.

## 4. Decisiones Técnicas (ADRs)
* **Stack:** React 19 + Vite 8 + TypeScript 7 (estricto) + Tailwind CSS v4 (`@tailwindcss/vite`) + React Router 7 + Zustand 5 + Lucide React + `@supabase/supabase-js`.
* **Estrategia de datos en desarrollo (Local-first):** Todo el flujo corre con datos hardcodeados en `src/mocks/` consumidos **exclusivamente** vía `src/services/`, respetando 1:1 el esquema relacional de Supabase.
* **Catálogo de marcas:** 6 marcas activas: **Natura**, **Natura Brasil**, **Avon**, **O Boticário**, **Eudora** y **Victoria's Secret**.
* **Showroom Panorámico Mobile (60 FPS):** Imagen WebP única (`public/images/puertas.webp`, `3:1`, `187.55 KB`) sobre lienzo fijo `960×320` con hotspots porcentuales, cero `backdrop-filter: blur()` dentro del scroll, animaciones exclusivamente GPU (`transform`, `opacity`) y barra de salto rápido (+50). La ruta `/marcas` conserva las `BrandDoorCard` como vista listado clásica.
* **Asesor Virtual Híbrido (Quiz + Chat IA):** Solapas tarjetero `Quiz Guiado` y `Chat con Lilen` debajo de `AvailabilitySwitch` en `/asesor` (`?modo=chat`), más puente contextual desde el Top 3 del Quiz. La futura integración con API de IA pasará obligatoriamente por Supabase Edge Function (`advisor-chat`) para jamás exponer keys en el frontend.
* **Tarjeta Sensorial editorial:** Rótulos cálidos por categoría en vez de lenguaje técnico, íconos visuales en notas y badge `% OFF` en footer del Bottom Sheet.
* **Despliegue SPA:** `vercel.json` en la raíz con rewrite SPA hacia `/index.html`.
* **Tipografía y Accesibilidad:** *Great Vibes* (logo), *Cormorant Garamond* (títulos editoriales) y *Plus Jakarta Sans* (UI/precios). Toggle `.a11y-enhanced` en `<html>` persistido en `localStorage`.

## 5. Pendientes / Bloqueos
* Definir pasarela de pagos online, proveedor/API de IA para `advisor-chat` y credenciales de **Supabase** (`.env`) cuando se decida migrar a producción.
* Proveer fotografía real de productos/logos cuando estén listos (la escena panorámica ya usa `public/images/puertas.webp`).
* Limpieza opcional de `src/views/mobile/PlaceholderSectionView.tsx` (ya sin referencias activas).

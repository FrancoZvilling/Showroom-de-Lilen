# Progreso del Proyecto — Showroom de Lilen

> Última actualización: 2026-12-24

## 1. Estado Actual
* **Fase:** Fase 1A — Storefront Mobile (Pulido de UX/UI en curso)
* **Módulo / Tarea en curso:** **Rediseño del Inicio Mobile (Puertas Artesanales sobre Escenario Vertical + simplificación sin switch de disponibilidad)** completado y verificado en `390x844`. Listo para el próximo ajuste móvil que indique el cliente.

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
* [x] **Pulido Asesor Virtual — Chat Boutique + Tarjetero (`/asesor`):** `src/types/advisor.ts`, `src/services/advisorChatService.ts`, `src/hooks/useAdvisorChat.ts`, `src/components/mobile/AdvisorChatPanel.tsx`, solapas tarjetero en `AdvisorQuizView.tsx` (sin `AvailabilitySwitch`, siempre recomendando sobre todo el catálogo) y WhatsApp flotante oculto en `/asesor?modo=chat`.
* [x] **Pulido Tarjeta Sensorial y Bottom Sheet de Producto:** `SensoryCardBlock.tsx` (títulos cálidos dinámicos por categoría + íconos en notas) y `ProductDetailBottomSheet.tsx` (badge `% OFF` en footer, `no-scrollbar`, reset `scrollTop = 0`, bloqueo de scroll de fondo y anclaje inferior).
* [x] **Rediseño Inicio Mobile — Puertas Artesanales Inmersivas + Simplificación:**
  * Eliminados `<AvailabilitySwitch />` y los chips horizontales de categorías del Inicio (`HomeShowroomView.tsx`, manteniendo categorías en el menú hamburguesa y sin tocar nada debajo de las puertas).
  * Rediseñado `CycleCountdownBanner.tsx` (Opción A) como **Placa de Atelier grabada** con esquinas rectas, doble filete dorado, 4 micro-remaches de bronce, **reloj analógico artesanal en SVG** con segundero GPU vivo (`atelier-clock-second`), cambio de marca discreto y enlace editorial `Promos →`, integrada al friso superior del muro sin píldora redundante.
  * Generada y optimizada la escena vertical atmosférica en `public/images/showroom-ambient.jpg` (`860×1147`, `106.03 KB`, referenciada desde `store_settings.ambient_doors_image_url`).
  * `src/components/mobile/ShowroomDoorsSection.tsx` + keyframes GPU-only en `src/index.css`: escenario **full-bleed de borde a borde** desde el contador de ciclos hasta la última puerta (con degradado orgánico inferior hacia el marfil), 6 puertas en arco de medio punto en grilla simétrica `2×3`, apliques de luz cálida con respiración ambiental (`opacity`), doble moldura dorada, pomo metálico artesanal y micro-animación de apertura de hoja en 3D (`rotateY(-24deg)`).

## 3. Próximos Pasos (Backlog Inmediato)
1. [ ] **Pulido continuo de Fase 1A (Mobile):** evaluar con la clienta las secciones debajo de las puertas en Inicio y si se simplifica el switch de disponibilidad también en otras vistas.
2. [ ] **Fase 1B — Storefront Desktop Panorámico (`>= 1024px`):** reutilizar el 100% de `/services`, `/hooks` y `/store` (pospuesto hasta terminar el pulido Mobile).
3. [ ] **Migración a Supabase (cuando el flujo web esté aprobado):** crear proyecto Supabase, generar migración SQL oficial + RLS + RPC de stock atómico + Edge Functions (`checkout`, `advisor-chat` IA) y activar `VITE_DATA_SOURCE=supabase`.
4. [ ] **Fase 2 — Panel de Control y Métricas:** Backoffice completo.

## 4. Decisiones Técnicas (ADRs)
* **Stack:** React 19 + Vite 8 + TypeScript 7 (estricto) + Tailwind CSS v4 (`@tailwindcss/vite`) + React Router 7 + Zustand 5 + Lucide React + `@supabase/supabase-js`.
* **Estrategia de datos en desarrollo (Local-first):** Todo el flujo corre con datos hardcodeados en `src/mocks/` consumidos **exclusivamente** vía `src/services/`, respetando 1:1 el esquema relacional de Supabase.
* **Catálogo de marcas:** 6 marcas activas: **Natura**, **Natura Brasil**, **Avon**, **O Boticário**, **Eudora** y **Victoria's Secret**.
* **Inicio Mobile simplificado + Puertas Artesanales (60 FPS):** Se retiró el switch de *Todo el catálogo / Entrega inmediata* del Inicio por feedback de la clienta (menor fricción cognitiva). El bloque de puertas usa una imagen vertical estática atmosférica (`public/images/showroom-ambient.jpg`, `106 KB`) con **6 puertas artesanales en arco (`2×3`)** encima y animaciones estrictamente GPU (`transform`, `opacity`, respetando `prefers-reduced-motion`). La ruta `/marcas` conserva las `BrandDoorCard` como vista listado clásica.
* **Asesor Virtual Híbrido (Quiz + Chat IA):** Solapas tarjetero `Quiz Guiado` y `Chat con Lilen` en `/asesor` (`?modo=chat`), puente desde el Top 3 y futura integración IA vía Supabase Edge Function (`advisor-chat`).
* **Tarjeta Sensorial editorial:** Rótulos cálidos por categoría, íconos visuales en notas y badge `% OFF` en footer del Bottom Sheet.
* **Despliegue SPA:** `vercel.json` en la raíz con rewrite SPA hacia `/index.html`.
* **Tipografía y Accesibilidad:** *Great Vibes* (logo), *Cormorant Garamond* (títulos editoriales) y *Plus Jakarta Sans* (UI/precios). Toggle `.a11y-enhanced` en `<html>` persistido en `localStorage`.

## 5. Pendientes / Bloqueos
* Definir pasarela de pagos online, proveedor/API de IA para `advisor-chat` y credenciales de **Supabase** (`.env`) cuando se decida migrar a producción.
* Proveer fotografía real de productos/logos cuando estén listos.
* Limpieza opcional de archivos sin uso activo (`ShowroomPanorama.tsx`, `PlaceholderSectionView.tsx`, `public/images/puertas.webp`) cuando se confirme que no se reutilizarán en Fase 1B Desktop.

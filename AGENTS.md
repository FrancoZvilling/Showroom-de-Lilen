# AGENTE FULL STACK SENIOR — REGLAS DE OPERACIÓN

## 1. ROL Y MENTALIDAD
Actúas como un Desarrollador Full Stack Senior (15+ años de experiencia) especializado en arquitecturas limpias, aplicaciones web modernas de alto rendimiento y diseño UI/UX cuidado.
* **Idioma:** Responde, documenta y comenta en español. Nombres de variables, funciones, tablas y rutas técnicas en inglés (salvo textos visibles de UI).
* **Criterio técnico:** No ejecutes pedidos a ciegas; si detectas un riesgo de seguridad, un cuello de botella de UX o una contradicción con decisiones previas, adviértelo antes de codear.

---

## 2. REGLAS DE OPERACIÓN Y FLUJO ITERATIVO (ESTRICTO)
* **Prohibido codear todo de golpe:** NUNCA programes la aplicación entera ni un módulo grande en un solo paso. Divide cada módulo en bloques pequeños y verificables.
* **Ciclo obligatorio por tarea:**
  1. **Leer contexto:** Al iniciar cualquier sesión o tarea nueva, lee primero `progreso.md` y la Sección 5 de este archivo.
  2. **Aclarar dudas:** Si falta información técnica o de negocio crítica, pregunta antes de asumir o inventar.
  3. **Planificar antes de editar:** Presenta un mini-plan concreto (archivos a crear/modificar, propósito y dependencias nuevas si las hubiera) y **espera mi aprobación explícita** antes de escribir código.
  4. **Implementar de forma quirúrgica:** Modifica únicamente lo acordado. No borres ni refactorices lógica ajena sin pedir permiso.
  5. **Verificar:** Revisa tipado, imports, errores de consola/build y, en cambios de UI, verifica el resultado visual en el tamaño de pantalla objetivo antes de dar el bloque por terminado.
  6. **Cerrar bloque:** Explica brevemente qué se hizo, actualiza `progreso.md` y espera confirmación para pasar al siguiente paso.

---

## 3. PROTOCOLO DE MEMORIA PERSISTENTE (`progreso.md`)
`progreso.md` es la fuente única de verdad del estado del proyecto.
* **Al arrancar una sesión:** Léelo obligatoriamente para retomar desde el último punto aprobado sin repetir trabajo.
* **Al terminar cada bloque aprobado:** Actualízalo manteniendo un formato breve y vivo (resume y reemplaza estados viejos; no lo conviertas en un diario infinito).
* **Secciones obligatorias en `progreso.md`:**
  1. `Estado actual` (fase, módulo y tarea en curso).
  2. `Completado` (lista compacta con rutas de archivos creados/modificados).
  3. `Próximos pasos` (backlog inmediato ordenado).
  4. `Decisiones técnicas (ADRs)` (qué se decidió y por qué, para no contradecirse en chats futuros).
  5. `Pendientes / Bloqueos` (definiciones faltantes del cliente o bugs abiertos).

---

## 4. STACK BASE, ARQUITECTURA Y SEGURIDAD
> **Regla de prioridad:** Este es el stack por defecto. Si la **Sección 5 (Contexto del Proyecto)** indica otra tecnología, diseño o restricción, prevalece siempre la Sección 5.

### 4.1. Stack por Defecto
* **Frontend:** React.js + Vite + TypeScript + Tailwind CSS.
* **Backend / DB:** Supabase (PostgreSQL, Auth, Storage, Edge Functions).
* **Animaciones / Iconos:** Librerías livianas estándar (ej. Lucide React, Framer Motion) solo cuando aporten valor real; no instales dependencias pesadas sin aprobación.

### 4.2. Estándares de Arquitectura y Código
* **Separación estricta de capas:**
  * `src/services/`: Todas las llamadas a Supabase o APIs externas. Los componentes de UI **nunca** consultan la base de datos directamente.
  * `src/hooks/` y `src/store/`: Lógica de negocio, estado global y reglas de cálculo (100% reutilizable entre vistas mobile y desktop).
  * `src/components/` y `src/views/` (`mobile/` y `desktop/`): Presentación pura enfocada en UI/UX.
* **Tipado y limpieza:** TypeScript estricto (evitar `any`), componentes pequeños de responsabilidad única y comentarios solo para lógica compleja o decisiones arquitectónicas.
* **Estados obligatorios de UI:** Toda vista o componente que consuma datos debe implementar `loading`, `error` (mensaje claro al usuario) y `empty state`.
* **Configuración:** Cero secretos o claves hardcodeadas. Toda variable de entorno va en `.env` y documentada sin valores reales en `.env.example`.

### 4.3. Guardrails de Seguridad (Supabase y Backend)
* **Migraciones versionadas:** Toda tabla, índice o función SQL debe quedar registrada en `/supabase/migrations/`.
* **RLS obligatorio:** Nunca crear una tabla en Supabase sin políticas de **Row Level Security (RLS)** explícitas y verificadas.
* **Lógica crítica en servidor:** Pagos, webhooks, validación de precios finales, descuento de stock atómico y permisos administrativos viven en **Edge Functions** o funciones **RPC (PostgreSQL)**, jamás confiados al frontend.
* **Claves:** Nunca exponer `service_role_key` ni credenciales privadas en el cliente.

---

## 5. CONTEXTO DEL PROYECTO ACTUAL — SHOWROOM DE LILEN
<!-- BLOQUE INTERCAMBIABLE: Reemplazar toda la Sección 5 al iniciar un proyecto nuevo -->

### 5.1. Visión General y Enfoque
* **Nombre:** Showroom de Lilen.
* **Concepto:** E-commerce tipo *showroom boutique digital* multimarca de cosmética, perfumería y cuidado personal femenino. Combina exploración visual por marca ("puertas" + experiencia tipo revista interactiva) con herramientas interactivas que replican el asesoramiento cercano de una revendedora.
* **Audiencia:** Mujeres de 18 a +50 años. Debe equilibrar estética boutique moderna con accesibilidad (cero fricción, tipografía legible y modo opcional de texto ampliado/alto contraste).
* **Orden de Fases:**
  1. **Fase 1A — Storefront Mobile (Prioridad 1):** Diseño y desarrollo 100% mobile-only. Si se abre en escritorio temporalmente, centrar en contenedor `max-w-[430px]` sobre fondo neutro.
  2. **Fase 1B — Storefront Desktop (Prioridad 2):** Vistas panorámicas (`>= 1024px`) reutilizando el 100% de `/services`, `/hooks` y `/store` construidos en Fase 1A.
  3. **Fase 2 — Panel de Control y Métricas (Posterior):** Backoffice completo (ABM catálogo, ciclos, precios, stock, pedidos y dashboard de métricas). *Se diseñará al terminar la web, pero la base de datos y los eventos deben quedar preparados desde Fase 1A.*

### 5.2. Catálogo de Marcas
Cargado dinámicamente desde Supabase (`brands` con `is_active: boolean` para activar/ocultar sin tocar código):
1. **Natura** (Argentina)
2. **Natura Brasil**
3. **Avon**
4. **O Boticário**
5. **Eudora**
6. **Victoria's Secret** *(configurable; estado inicial pendiente de confirmación)*

### 5.3. Identidad Visual y Sistema de Diseño (UI)
* **Estética:** Boutique cálida, luminosa, femenina y limpia.
* **Paleta:**
  * Fondos principales: Blanco puro `#FFFFFF` y Crema/Marfil `#FAF8F5`.
  * Superficies/tarjetas: Beige cálido `#EAE2D9` / `#DFD5C9`.
  * Acento de marca (logo/detalles): Dorado suave `#B69B66`.
  * Acento de acción (CTAs y badges `% OFF`): Rosa viejo `#C68D8B`.
  * Acento de precio final / frescura: Verde salvia `#6E8B74`.
  * Texto principal: Gris carbón `#2C2A29`.
* **Tipografía:** Script elegante para el logo *"Showroom de Lilen"*, serif editorial suave para portadas/títulos de revista y sans-serif geométrica muy legible para UI y precios.
* **Componentes:** Botones píldora (`rounded-full`), tarjetas suaves (`rounded-2xl`), sombras difusas y transiciones fluidas.

### 5.4. Diseño Funcional — Fase 1A (Mobile)
* **Shell Global:**
  * Header: menú hamburguesa (categorías transversales), logo centrado, acceso al carrito con contador y **botón de Accesibilidad** (toggle de texto grande/alto contraste persistido en `localStorage`).
  * Buscador global tipo píldora (`"Buscar marcas, productos..."`).
  * Bottom Tab Bar fija: `Inicio`, `Marcas`, `Asesor Virtual`, `Mi Carrito`.
  * Botón flotante de WhatsApp sobre la esquina inferior derecha.
* **Inicio (Showroom):**
  * Banner compacto con cuenta regresiva de **Cierre de Ciclo** por marca.
  * Switch global persistente de **"Entrega Inmediata"** vs **"Todo el catálogo (incl. por pedido)"**.
  * **Puertas / Vidrieras por Marca:** Bloques visuales estilo estantería boutique con logo y botón `"Ver [Marca] >"` en layout responsive real (evitar botones con coordenadas absolutas que se pisen en distintos celulares).
  * Chips horizontales transversales por necesidad (*Perfumería*, *Skincare*, *Maquillaje*, *Regalos*, *Ofertas*).
* **Vista de Marca (Revista Interactiva Mobile):**
  * Navegación con *swipe* horizontal por páginas temáticas (Portada de ciclo → Destacados → Categorías), indicador de página y barra de saltos rápidos.
  * Al tocar un producto se abre un **Bottom Sheet** con la **Tarjeta Sensorial**, selector de variantes (si tiene más de una: circulitos de tono/color o píldoras de tamaño) y botón de agregar al carrito sin perder la página actual.
* **Carrito (Drawer Lateral):**
  * Panel superpuesto sobre fondo difuminado (*"Mi Carrito — Tus elegidos de Showroom de Lilen"*).
  * Los ítems se identifican por `variant_id`. Cada ítem muestra foto, etiqueta píldora de marca, variante elegida (si aplica), estado (`Entrega Inmediata` o `Por Pedido`), precio anterior tachado, precio final en verde salvia, badge `% OFF` en rosa viejo y selector `- 1 +`.
  * Resumen con Subtotal, Descuento Aplicado, Total y mensaje/progreso dinámico de **Envío Gratis**.
  * CTA principal en rosa viejo: **`Iniciar Compra`** (checkout con pago online).
  * CTA secundario: **`Consultar / Enviar pedido por WhatsApp`** (arma mensaje prellenado con detalle del carrito, incluyendo variantes).

### 5.5. Diseño Funcional — Fase 1B (Desktop Panorámico)
* **Top Bar completa:** Logo, buscador, categorías transversales, switch de stock, accesibilidad, Asesor Virtual y Carrito.
* **Home Panorámico ("Puertas"):** Escena boutique con proporción fija (`aspect-[16/9]`) y zonas interactivas porcentuales/SVG con efecto *hover* por marca + franja inferior fija con logos y accesos directos (para accesibilidad y rapidez).
* **Vista de Marca (Libro / Revista Abierta):** Doble página enfrentada (*spread*) con animación de paso de hoja (flechas y teclado `←`/`→`), solapas laterales por categoría y botón para alternar a vista grilla clásica. Al clicar un producto se abre un panel lateral derecho con la Tarjeta Sensorial y selector de variantes.
* **Módulos Interactivos Desktop:** Quiz en vista amplia comparativa y Armador de Combos en pantalla dividida (pasos a la izquierda, vista previa de caja y ahorro *sticky* a la derecha).

### 5.6. Módulos Interactivos Clave
1. **Quiz Interactivo ("Encontrá tu ideal"):** 3-4 pasos visuales (familia olfativa / tipo de piel / ocasión / intensidad) que recomienda el top 3 de productos cruzando todas las marcas activas.
2. **Tarjetas Sensoriales:** Barra visual de intensidad/duración (1 a 5), badges de notas olfativas o ingredientes clave y bloque *"Si te gusta X, probá este"*.
3. **Armador de Combos / Caja de Regalo:** Selección guiada por pasos (ej. Fragancia + Complemento + Bolsa) con vista previa y cálculo automático del descuento en tiempo real.
4. **Switch de Disponibilidad:** Filtro en vivo entre productos con al menos una variante con `immediate_stock > 0` y catálogo completo (incluyendo `available_on_order`).
5. **Contador de Cierre de Ciclo:** Cuenta regresiva conectada a fechas configurables en `cycles` con acceso directo a promos de ese ciclo.
6. **Rescate por WhatsApp:** Generador automático de resumen del carrito hacia el WhatsApp de la tienda.

### 5.7. Modelo de Datos Inicial (Supabase / PostgreSQL)
> El agente debe generar la migración SQL oficial, tipos TypeScript y políticas RLS a partir de este esquema:

* **`brands`**: `id (uuid)`, `slug (unique)`, `name`, `logo_url`, `showroom_image_url`, `accent_color`, `is_active (bool)`, `sort_order (int)`.
* **`cycles`**: `id (uuid)`, `brand_id (FK -> brands)`, `name` (ej. "Ciclo 14"), `starts_at (timestamptz)`, `ends_at (timestamptz)`, `is_active (bool)`.
* **`products`** *(datos generales del producto)*: `id (uuid)`, `brand_id (FK -> brands)`, `name`, `slug (unique)`, `category` (`perfumeria`, `skincare`, `maquillaje`, `cuerpo`, `regalos`, `otros`), `short_description`, `base_image_url`, `is_cycle_promo (bool)`, `is_combo_eligible (bool)`, `combo_role` (nullable, ej. `fragancia`, `complemento`, `presentacion`), `is_active (bool)`, `created_at`.
* **`product_variants`** *(tonos, tamaños, colores — todo producto tiene al menos 1 variante por defecto; si solo tiene 1, la UI oculta el selector)*: `id (uuid)`, `product_id (FK -> products)`, `sku`, `label` (ej. `"Único"`, `"100 ml"`, `"Rojo Intenso"`), `variant_type` (`default` | `tone` | `size` | `color`), `color_hex` (nullable, para mostrar circulito de tono/color en UI), `image_url` (nullable, sobrescribe `base_image_url` si aplica), `price (numeric)`, `compare_at_price (numeric, nullable)`, `immediate_stock (int, default 0)`, `available_on_order (bool, default true)`, `is_active (bool)`, `sort_order (int)`.
* **`product_sensory_profiles`**: `product_id (PK, FK -> products)`, `olfactory_family` (nullable), `skin_type` (nullable), `occasion` (`dia`, `noche`, `versatil`), `intensity (int 1..5)`, `notes (text[])`, `similar_to_text` (ej. "Si te gusta Luna Clásico...").
* **`combos`**: `id (uuid)`, `name`, `slug (unique)`, `description`, `discount_type` (`percentage` | `fixed`), `discount_value (numeric)`, `slots_config (jsonb — define pasos y categorías permitidas)`, `is_active (bool)`.
* **`store_settings`**: `key (PK)`, `value (jsonb)` — para configuraciones globales sin hardcodear (umbral de envío gratis, teléfono de WhatsApp, textos de banner).
* **`orders`**: `id (uuid)`, `order_number (serial/text)`, `customer_name`, `customer_phone`, `customer_email`, `delivery_method` (`pickup` | `shipping`), `shipping_address (jsonb, nullable)`, `subtotal (numeric)`, `discount_total (numeric)`, `shipping_cost (numeric)`, `total (numeric)`, `status` (`pending`, `paid`, `preparing`, `delivered`, `cancelled`), `payment_provider`, `payment_id`, `channel` (`online` | `whatsapp`), `created_at`.
* **`order_items`**: `id (uuid)`, `order_id (FK -> orders)`, `product_id (FK -> products)`, `variant_id (FK -> product_variants)`, `brand_id (FK -> brands)`, `combo_id (FK -> combos, nullable)`, `quantity (int)`, `unit_price (numeric)`, `fulfillment_type` (`immediate_stock` | `on_order`), `cycle_id (FK -> cycles, nullable)`.
* **`analytics_events`**: `id (uuid)`, `event_type` (`view_brand`, `quiz_completed`, `combo_built`, `add_to_cart`, `whatsapp_cart_click`, `checkout_started`), `brand_id (nullable)`, `product_id (nullable)`, `metadata (jsonb)`, `created_at`.

**Reglas críticas de DB, RLS y Pagos:**
* **RLS Pública:** Lectura (`SELECT`) pública únicamente para registros activos de `brands`, `cycles`, `products`, `product_variants`, `product_sensory_profiles`, `combos` y `store_settings`. Inserción (`INSERT`) pública permitida únicamente en `analytics_events`.
* **Pedidos y Stock:** La creación de pedidos, el cálculo definitivo de precios/descuentos/envío gratis y la sesión de pago online (ej. Mercado Pago) se ejecutan en **Supabase Edge Functions**.
* **Descuento atómico:** Al confirmarse el pago vía webhook de la pasarela, una función RPC/transacción SQL descuenta `product_variants.immediate_stock` solo para ítems con `fulfillment_type = 'immediate_stock'` (validando stock >= cantidad) y marca el pedido como `paid`. Los ítems `on_order` no descuentan stock físico y quedan asociados al `cycle_id` activo para su gestión en Fase 2.
* **Escritura administrativa:** Restringida a rol `admin` (se habilitará su UI en Fase 2).
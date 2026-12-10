import { getProducts } from '@/services/catalogService';
import { getDataSource, getSupabaseClient } from '@/services/supabaseClient';
import type {
  AdvisorMessage,
  AdvisorQuizContext,
  ProductCategory,
  ProductWithDetails,
  SendAdvisorMessageInput,
  SendAdvisorMessageResponse,
} from '@/types';
import {
  formatArsPrice,
  getDefaultVariant,
  hasImmediateStock,
} from '@/utils/productHelpers';

export const INITIAL_SUGGESTED_PROMPTS: readonly string[] = [
  'Perfumes dulces para noche',
  '¿Qué tenés para entrega hoy?',
  'Regalo hasta $40.000',
  'Alternativa a La Vie Est Belle',
];

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function extractMaxBudgetArs(normalizedQuery: string): number | null {
  // Soporta formatos como "hasta 40000", "$40.000", "menos de 35 mil", "40k"
  const milMatch = normalizedQuery.match(/(?:hasta|menos de|presupuesto|por)\s*\$?\s*(\d{2,3})\s*(?:mil|k)\b/);
  if (milMatch) {
    return Number(milMatch[1]) * 1000;
  }

  const rawNumberMatch = normalizedQuery.match(
    /(?:hasta|menos de|presupuesto|por|\$)\s*(\d{2,3}[.\s]?\d{3}|\d{5,6})/,
  );
  if (rawNumberMatch) {
    const cleaned = Number(rawNumberMatch[1].replace(/[.\s]/g, ''));
    if (cleaned >= 5000 && cleaned <= 500000) {
      return cleaned;
    }
  }

  return null;
}

function detectCategory(normalizedQuery: string): ProductCategory | null {
  if (/\b(perfume|perfumes|fragancia|fragancias|aroma|mist|colonia|parfum|splash)\b/.test(normalizedQuery)) {
    return 'perfumeria';
  }
  if (/\b(skincare|rostro|cara|serum|hialuronico|vitamina c|facial|manchas)\b/.test(normalizedQuery)) {
    return 'skincare';
  }
  if (/\b(maquillaje|labial|labios|gloss|rubor|base|tono|tonos|color)\b/.test(normalizedQuery)) {
    return 'maquillaje';
  }
  if (/\b(cuerpo|corporal|crema|locion|hidratante|manos|pulpa)\b/.test(normalizedQuery)) {
    return 'cuerpo';
  }
  if (/\b(bolsa|caja|neceser|envoltorio)\b/.test(normalizedQuery)) {
    return 'regalos';
  }
  return null;
}

function getMinPrice(product: ProductWithDetails): number {
  const activePrices = product.variants
    .filter((v) => v.is_active)
    .map((v) => v.price);
  return activePrices.length > 0 ? Math.min(...activePrices) : 0;
}

export function createWelcomeMessage(): AdvisorMessage {
  return {
    id: 'advisor-welcome',
    role: 'assistant',
    content:
      '¡Hola! Soy la Asesora Virtual de Showroom de Lilen. Contame qué estás buscando —un perfume, un tono de labial, cuidado para tu piel o una idea de regalo— y te muestro las mejores opciones de nuestras 6 marcas.',
    quickReplies: [...INITIAL_SUGGESTED_PROMPTS],
    createdAt: new Date().toISOString(),
  };
}

export function createQuizBridgeMessage(
  context: AdvisorQuizContext,
): AdvisorMessage {
  const names = context.topProducts
    .slice(0, 3)
    .map((p) => `${p.name} (${p.brand.name})`)
    .join(', ');

  return {
    id: `advisor-quiz-bridge-${Date.now()}`,
    role: 'assistant',
    content: names
      ? `Ya tengo a mano tus 3 recomendados del Quiz: ${names}. ¿Querés que te cuente cuál dura más, cómo comparar sus notas o qué opción conviene según tu presupuesto?`
      : 'Ya tengo tus respuestas del Quiz. Contame qué te gustaría comparar o si buscás una alternativa en otro rango de precio.',
    recommendedProducts: context.topProducts.slice(0, 3),
    quickReplies: [
      '¿Cuál de estos dura más?',
      '¿Cuál me recomendás para regalar?',
      'Mostrame una opción más económica',
    ],
    createdAt: new Date().toISOString(),
  };
}

function buildComparisonReply(
  context: AdvisorQuizContext,
  normalizedQuery: string,
): SendAdvisorMessageResponse | null {
  if (context.topProducts.length === 0) return null;

  const asksDuration = /\b(dura|duracion|intens|fuerte|fijacion|estela)\b/.test(
    normalizedQuery,
  );
  const asksCheaper = /\b(econom|barat|accesibl|precio|menos)\b/.test(
    normalizedQuery,
  );
  const asksCompare = /\b(compara|cual conviene|diferencia|estos|estas|regalar)\b/.test(
    normalizedQuery,
  );

  if (!asksDuration && !asksCheaper && !asksCompare) {
    return null;
  }

  const ordered = [...context.topProducts];

  if (asksDuration) {
    ordered.sort(
      (a, b) =>
        (b.sensory_profile?.intensity ?? 0) - (a.sensory_profile?.intensity ?? 0),
    );
    const top = ordered[0];
    const intensity = top.sensory_profile?.intensity ?? 4;
    return {
      reply: `De tu selección del Quiz, el que tiene mayor presencia y duración es **${top.name}** de ${top.brand.name} (intensidad ${intensity}/5). Te dejo tus opciones ordenadas de más intensa a más sutil para que elijas tranquila:`,
      recommendedProducts: ordered.slice(0, 3),
      quickReplies: [
        '¿Cuál es más económico?',
        '¿Alguno tiene entrega hoy?',
        'Quiero ver alternativas florales',
      ],
      provider: 'mock_local',
    };
  }

  if (asksCheaper) {
    ordered.sort((a, b) => getMinPrice(a) - getMinPrice(b));
    const bestValue = ordered[0];
    return {
      reply: `La alternativa más accesible de tu Top 3 es **${bestValue.name}** (${bestValue.brand.name}) desde ${formatArsPrice(getMinPrice(bestValue))}. Acá tenés tus opciones ordenadas por precio:`,
      recommendedProducts: ordered.slice(0, 3),
      quickReplies: [
        '¿Cuál de estos dura más?',
        'Regalo hasta $40.000',
        '¿Qué tenés en oferta?',
      ],
      provider: 'mock_local',
    };
  }

  return {
    reply: `Comparando tus recomendados del Quiz, si buscás un impacto especial elegí **${ordered[0].name}** (${ordered[0].brand.name}), y si preferís una opción súper versátil también podés mirar **${ordered[1]?.name ?? ordered[0].name}**. Tocá cualquiera para abrir su Tarjeta Sensorial completa:`,
    recommendedProducts: ordered.slice(0, 3),
    quickReplies: [
      '¿Cuál dura más?',
      '¿Cuál tiene entrega inmediata?',
      'Quiero buscar otra categoría',
    ],
    provider: 'mock_local',
  };
}

/**
 * Envía un mensaje a la Asesora Virtual.
 * - En modo 'mock': motor local inteligente conectado a `catalogService`.
 * - En modo 'supabase': invoca la Edge Function `advisor-chat` (la API key de la IA nunca vive en el frontend).
 */
export async function sendAdvisorMessage(
  input: SendAdvisorMessageInput,
): Promise<SendAdvisorMessageResponse> {
  const cleanMessage = input.userMessage.trim();
  if (!cleanMessage) {
    throw new Error('Escribí una consulta para que pueda ayudarte.');
  }

  if (getDataSource() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase no está configurado todavía.');
    }

    const { data, error } = await client.functions.invoke<SendAdvisorMessageResponse>(
      'advisor-chat',
      {
        body: {
          message: cleanMessage,
          history: input.history.slice(-8).map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          onlyImmediateStock: input.onlyImmediateStock,
          quizContext: input.quizContext
            ? {
                answers: input.quizContext.answers,
                topProductIds: input.quizContext.topProducts.map((p) => p.id),
              }
            : null,
        },
      },
    );

    if (error || !data) {
      throw new Error(
        error?.message ?? 'No pudimos conectar con la asesora en este momento.',
      );
    }

    return { ...data, provider: 'supabase_edge_ai' };
  }

  // Simular tiempo natural de escritura para verificar UX de "Escribiendo..."
  await new Promise((resolve) => window.setTimeout(resolve, 520));

  const q = normalize(cleanMessage);

  // 1. Si viene del Quiz y pregunta sobre sus resultados, responder con contexto
  if (input.quizContext) {
    const quizReply = buildComparisonReply(input.quizContext, q);
    if (quizReply) return quizReply;
  }

  const wantsImmediate =
    input.onlyImmediateStock ||
    /\b(hoy|inmediat|stock|ahora|ya|disponible)\b/.test(q);
  const wantsOffers = /\b(oferta|ofertas|promo|promos|descuento|ciclo)\b/.test(q);
  const wantsGift = /\b(regalo|regalar|cumple|madre|aniversario|combo)\b/.test(q);
  const maxBudget = extractMaxBudgetArs(q);
  const detectedCategory = detectCategory(q);

  const catalog = await getProducts({
    onlyImmediateStock: wantsImmediate ? true : undefined,
    onlyCyclePromos: wantsOffers ? true : undefined,
  });

  const tokens = q
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 3 && !['para', 'con', 'que', 'una', 'unos', 'unas', 'tenes', 'quiero', 'busco', 'algo', 'hasta', 'menos'].includes(token));

  const scored = catalog
    .filter((product) => (wantsGift ? true : product.category !== 'regalos'))
    .map((product) => {
      let score = 0;
      const profile = product.sensory_profile;
      const minPrice = getMinPrice(product);
      const defaultVariant = getDefaultVariant(product, wantsImmediate);

      if (maxBudget !== null) {
        if (minPrice <= maxBudget) {
          score += 24;
        } else {
          score -= 35;
        }
      }

      if (detectedCategory && product.category === detectedCategory) {
        score += 26;
      }

      const brandNorm = normalize(product.brand.name);
      if (q.includes(brandNorm) || (brandNorm.includes('victoria') && q.includes('victoria')) || (brandNorm.includes('boticario') && q.includes('boticario'))) {
        score += 36;
      }

      // Coincidencia directa con bloque "Si te gusta X..."
      const similarNorm = normalize(profile?.similar_to_text ?? '');
      if (similarNorm) {
        for (const token of tokens) {
          if (similarNorm.includes(token)) {
            score += 18;
          }
        }
      }

      const searchable = normalize(
        [
          product.name,
          product.short_description,
          product.category,
          profile?.olfactory_family ?? '',
          profile?.skin_type ?? '',
          profile?.occasion ?? '',
          ...(profile?.notes ?? []),
          ...product.variants.map((v) => v.label),
        ].join(' '),
      );

      for (const token of tokens) {
        if (searchable.includes(token)) {
          score += 12;
        }
      }

      if (wantsImmediate && hasImmediateStock(product)) {
        score += 10;
      }
      if (product.is_cycle_promo) {
        score += 4;
      }
      if (defaultVariant.compare_at_price && defaultVariant.compare_at_price > defaultVariant.price) {
        score += 3;
      }

      return { product, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  const topMatches = scored.slice(0, 3).map((entry) => entry.product);

  if (topMatches.length === 0) {
    const fallbackProducts = (await getProducts({ onlyCyclePromos: true })).slice(0, 2);
    return {
      reply:
        'No encontré una coincidencia exacta con todos esos criterios, pero mirá estos elegidos en oferta de ciclo que suelen enamorar. Si me contás si buscás perfume, skincare o maquillaje (y si preferís aroma dulce, floral o fresco), te afino la recomendación al instante.',
      recommendedProducts: fallbackProducts,
      quickReplies: [
        'Perfumes florales suaves',
        'Skincare para hidratar',
        'Labiales en stock hoy',
      ],
      provider: 'mock_local',
    };
  }

  const introParts: string[] = [];
  if (maxBudget !== null) {
    introParts.push(`dentro de un presupuesto de hasta ${formatArsPrice(maxBudget)}`);
  }
  if (wantsImmediate) {
    introParts.push('con entrega inmediata hoy');
  }
  if (wantsOffers) {
    introParts.push('en oferta de ciclo');
  }

  const contextPhrase =
    introParts.length > 0 ? ` ${introParts.join(' y ')}` : '';

  const lead = topMatches[0];
  const similarHint =
    lead.sensory_profile?.similar_to_text && /\b(parece|alternativa|similar|como|tipo|gusta)\b/.test(q)
      ? ` ${lead.sensory_profile.similar_to_text}`
      : '';

  const reply = `¡Me encanta esa búsqueda! Pensando en lo que me contaste${contextPhrase}, te separé ${
    topMatches.length === 1 ? 'esta opción ideal' : `estas ${topMatches.length} opciones`
  } del showroom.${similarHint} Tocá cualquiera para ver su Tarjeta Sensorial, tonos o sumarla al carrito:`;

  return {
    reply,
    recommendedProducts: topMatches,
    quickReplies: wantsGift
      ? ['Ver opciones en oferta', '¿Cuál tiene entrega hoy?', 'Perfumes suaves para día']
      : ['¿Tenés algo más dulce?', 'Mostrame en entrega hoy', 'Idea de regalo hasta $40.000'],
    provider: 'mock_local',
  };
}

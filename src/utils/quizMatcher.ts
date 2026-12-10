import type {
  OlfactoryFamily,
  ProductWithDetails,
  SensoryOccasion,
  SkinType,
} from '@/types';

export type QuizGoal = 'perfumeria' | 'cuidado' | 'maquillaje' | 'sorprendeme';

export type QuizIntensityPreference = 'suave' | 'moderada' | 'intensa';

export interface QuizAnswers {
  goal: QuizGoal | null;
  olfactoryFamily: OlfactoryFamily | null;
  skinType: SkinType | null;
  occasion: SensoryOccasion | null;
  intensity: QuizIntensityPreference | null;
}

export interface QuizRecommendation {
  product: ProductWithDetails;
  rank: 1 | 2 | 3;
  matchPercentage: number;
  reasons: string[];
}

const FAMILY_LABELS: Record<OlfactoryFamily, string> = {
  floral: 'familia floral',
  frutal: 'familia frutal',
  dulce: 'familia dulce',
  amaderada: 'familia amaderada',
  citrica: 'notas cítricas',
  oriental: 'familia oriental',
  fresca: 'familia fresca',
};

const SKIN_LABELS: Record<SkinType, string> = {
  seca: 'piel seca',
  mixta: 'piel mixta',
  grasa: 'piel grasa',
  sensible: 'piel sensible',
  todo_tipo: 'todo tipo de piel',
};

const OCCASION_LABELS: Record<SensoryOccasion, string> = {
  dia: 'uso de día',
  noche: 'salidas de noche',
  versatil: 'uso versátil',
};

function matchesGoal(product: ProductWithDetails, goal: QuizGoal): boolean {
  switch (goal) {
    case 'perfumeria':
      return product.category === 'perfumeria';
    case 'cuidado':
      return product.category === 'skincare' || product.category === 'cuerpo';
    case 'maquillaje':
      return product.category === 'maquillaje';
    case 'sorprendeme':
      return product.category !== 'regalos';
  }
}

function getTargetIntensity(pref: QuizIntensityPreference): number {
  switch (pref) {
    case 'suave':
      return 2;
    case 'moderada':
      return 3;
    case 'intensa':
      return 5;
  }
}

function areFamiliesClose(a: OlfactoryFamily, b: OlfactoryFamily): boolean {
  const clusters: OlfactoryFamily[][] = [
    ['dulce', 'oriental', 'amaderada'],
    ['floral', 'frutal', 'fresca', 'citrica'],
  ];
  return clusters.some((cluster) => cluster.includes(a) && cluster.includes(b));
}

/**
 * Calcula el Top 3 de productos más afines a las respuestas del Quiz
 * cruzando todas las marcas activas.
 */
export function matchQuizProducts(
  products: ProductWithDetails[],
  answers: QuizAnswers,
): QuizRecommendation[] {
  const eligible = products.filter((product) => product.category !== 'regalos');
  if (eligible.length === 0) return [];

  const scored = eligible.map((product) => {
    const profile = product.sensory_profile;
    let score = 0;
    const reasons: string[] = [];

    // 1. Objetivo / categoría (hasta 40 pts)
    if (answers.goal) {
      if (matchesGoal(product, answers.goal)) {
        score += answers.goal === 'sorprendeme' ? 28 : 40;
        if (answers.goal === 'perfumeria') reasons.push('Fragancia destacada');
        if (answers.goal === 'cuidado') reasons.push('Cuidado facial o corporal');
        if (answers.goal === 'maquillaje') reasons.push('Maquillaje de alta duración');
      } else {
        score += 4;
      }
    }

    // 2. Familia olfativa o tipo de piel (hasta 30 pts)
    if (answers.olfactoryFamily && profile?.olfactory_family) {
      if (profile.olfactory_family === answers.olfactoryFamily) {
        score += 30;
        reasons.push(`Coincide con ${FAMILY_LABELS[answers.olfactoryFamily]}`);
      } else if (areFamiliesClose(profile.olfactory_family, answers.olfactoryFamily)) {
        score += 18;
        reasons.push(`Perfil afín (${FAMILY_LABELS[profile.olfactory_family]})`);
      }
    }

    if (answers.skinType && profile?.skin_type) {
      if (profile.skin_type === answers.skinType) {
        score += 30;
        reasons.push(`Pensado para ${SKIN_LABELS[answers.skinType]}`);
      } else if (profile.skin_type === 'todo_tipo') {
        score += 22;
        reasons.push('Apto para todo tipo de piel');
      }
    }

    // 3. Ocasión (hasta 18 pts)
    if (answers.occasion && profile) {
      if (profile.occasion === answers.occasion) {
        score += 18;
        reasons.push(`Ideal para ${OCCASION_LABELS[answers.occasion]}`);
      } else if (profile.occasion === 'versatil' || answers.occasion === 'versatil') {
        score += 12;
        reasons.push('Versátil para día y noche');
      }
    }

    // 4. Intensidad (hasta 12 pts)
    if (answers.intensity && profile) {
      const target = getTargetIntensity(answers.intensity);
      const distance = Math.abs(profile.intensity - target);
      if (distance === 0) {
        score += 12;
        reasons.push(`Intensidad ${profile.intensity}/5 exacta`);
      } else if (distance === 1) {
        score += 8;
        reasons.push(`Intensidad ${profile.intensity}/5 muy cercana`);
      } else if (distance === 2) {
        score += 3;
      }
    }

    // Bonus leve si está en oferta de ciclo para desempatar
    if (product.is_cycle_promo) {
      score += 2;
    }

    if (reasons.length === 0 && profile?.notes.length) {
      reasons.push(`Notas de ${profile.notes.slice(0, 2).join(' y ')}`);
    }

    return {
      product,
      score,
      reasons: reasons.slice(0, 3),
    };
  });

  scored.sort((a, b) => b.score - a.score);

  // Fomentar variedad multimarca en el Top 3 cuando los puntajes están muy cerca
  const chosen: typeof scored = [];
  const usedBrands = new Set<string>();

  for (const candidate of scored) {
    if (chosen.length >= 3) break;
    const isBrandRepeated = usedBrands.has(candidate.product.brand_id);
    const hasAlternativeBrandClose = scored.some(
      (alt) =>
        !chosen.includes(alt) &&
        !usedBrands.has(alt.product.brand_id) &&
        candidate.score - alt.score <= 8,
    );

    if (isBrandRepeated && hasAlternativeBrandClose) {
      continue;
    }

    chosen.push(candidate);
    usedBrands.add(candidate.product.brand_id);
  }

  // Completar hasta 3 si faltó alguno por el filtro de variedad
  for (const candidate of scored) {
    if (chosen.length >= 3) break;
    if (!chosen.includes(candidate)) {
      chosen.push(candidate);
    }
  }

  return chosen.slice(0, 3).map((item, idx) => {
    const normalizedPct = Math.min(99, Math.max(74, Math.round(62 + item.score * 0.37)));
    return {
      product: item.product,
      rank: (idx + 1) as 1 | 2 | 3,
      matchPercentage: normalizedPct,
      reasons: item.reasons,
    };
  });
}

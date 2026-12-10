import { useCallback, useMemo, useRef, useState } from 'react';
import { trackEvent } from '@/services/analyticsService';
import type {
  OlfactoryFamily,
  ProductWithDetails,
  SensoryOccasion,
  SkinType,
} from '@/types';
import {
  matchQuizProducts,
  type QuizAnswers,
  type QuizGoal,
  type QuizIntensityPreference,
  type QuizRecommendation,
} from '@/utils/quizMatcher';

export const QUIZ_TOTAL_STEPS = 4;

const INITIAL_ANSWERS: QuizAnswers = {
  goal: null,
  olfactoryFamily: null,
  skinType: null,
  occasion: null,
  intensity: null,
};

export interface UseBeautyQuizResult {
  step: number;
  isCompleted: boolean;
  answers: QuizAnswers;
  usesSkinStep: boolean;
  recommendations: QuizRecommendation[];
  selectGoal: (goal: QuizGoal) => void;
  selectOlfactoryFamily: (family: OlfactoryFamily) => void;
  selectSkinType: (skinType: SkinType) => void;
  selectOccasion: (occasion: SensoryOccasion) => void;
  selectIntensity: (intensity: QuizIntensityPreference) => void;
  goBack: () => void;
  reset: () => void;
}

export function useBeautyQuiz(
  products: ProductWithDetails[],
): UseBeautyQuizResult {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>(INITIAL_ANSWERS);
  const trackedCompletionRef = useRef(false);

  const usesSkinStep =
    answers.goal === 'cuidado' || answers.goal === 'maquillaje';
  const isCompleted = step >= QUIZ_TOTAL_STEPS;

  const recommendations = useMemo(() => {
    if (!isCompleted) return [];
    return matchQuizProducts(products, answers);
  }, [isCompleted, products, answers]);

  const selectGoal = useCallback((goal: QuizGoal) => {
    trackedCompletionRef.current = false;
    setAnswers((prev) => ({
      ...prev,
      goal,
      olfactoryFamily:
        goal === 'cuidado' || goal === 'maquillaje' ? null : prev.olfactoryFamily,
      skinType:
        goal === 'perfumeria' || goal === 'sorprendeme' ? null : prev.skinType,
    }));
    setStep(1);
  }, []);

  const selectOlfactoryFamily = useCallback((olfactoryFamily: OlfactoryFamily) => {
    setAnswers((prev) => ({ ...prev, olfactoryFamily, skinType: null }));
    setStep(2);
  }, []);

  const selectSkinType = useCallback((skinType: SkinType) => {
    setAnswers((prev) => ({ ...prev, skinType, olfactoryFamily: null }));
    setStep(2);
  }, []);

  const selectOccasion = useCallback((occasion: SensoryOccasion) => {
    setAnswers((prev) => ({ ...prev, occasion }));
    setStep(3);
  }, []);

  const selectIntensity = useCallback(
    (intensity: QuizIntensityPreference) => {
      const nextAnswers: QuizAnswers = { ...answers, intensity };
      setAnswers(nextAnswers);
      setStep(QUIZ_TOTAL_STEPS);

      if (!trackedCompletionRef.current) {
        trackedCompletionRef.current = true;
        const top = matchQuizProducts(products, nextAnswers);
        void trackEvent({
          event_type: 'quiz_completed',
          brand_id: top[0]?.product.brand.id ?? null,
          product_id: top[0]?.product.id ?? null,
          metadata: {
            goal: nextAnswers.goal,
            olfactory_family: nextAnswers.olfactoryFamily,
            skin_type: nextAnswers.skinType,
            occasion: nextAnswers.occasion,
            intensity: nextAnswers.intensity,
            recommended_ids: top.map((item) => item.product.id),
          },
        });
      }
    },
    [answers, products],
  );

  const goBack = useCallback(() => {
    trackedCompletionRef.current = false;
    setStep((current) => Math.max(0, current - 1));
  }, []);

  const reset = useCallback(() => {
    trackedCompletionRef.current = false;
    setAnswers(INITIAL_ANSWERS);
    setStep(0);
  }, []);

  return {
    step,
    isCompleted,
    answers,
    usesSkinStep,
    recommendations,
    selectGoal,
    selectOlfactoryFamily,
    selectSkinType,
    selectOccasion,
    selectIntensity,
    goBack,
    reset,
  };
}

import type { ProductWithDetails } from '@/types/database';
import type { QuizAnswers } from '@/utils/quizMatcher';

export type AdvisorMessageRole = 'assistant' | 'user';

export type AdvisorChatProvider = 'mock_local' | 'supabase_edge_ai';

export interface AdvisorQuizContext {
  answers: QuizAnswers;
  topProducts: ProductWithDetails[];
}

export interface AdvisorMessage {
  id: string;
  role: AdvisorMessageRole;
  content: string;
  recommendedProducts?: ProductWithDetails[];
  quickReplies?: string[];
  createdAt: string;
}

export interface SendAdvisorMessageInput {
  history: AdvisorMessage[];
  userMessage: string;
  onlyImmediateStock: boolean;
  quizContext?: AdvisorQuizContext | null;
}

export interface SendAdvisorMessageResponse {
  reply: string;
  recommendedProducts: ProductWithDetails[];
  quickReplies: string[];
  provider: AdvisorChatProvider;
}

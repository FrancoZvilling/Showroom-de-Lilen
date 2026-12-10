import { useCallback, useRef, useState } from 'react';
import {
  createQuizBridgeMessage,
  createWelcomeMessage,
  INITIAL_SUGGESTED_PROMPTS,
  sendAdvisorMessage,
} from '@/services/advisorChatService';
import type { AdvisorMessage, AdvisorQuizContext } from '@/types';

export interface UseAdvisorChatResult {
  messages: AdvisorMessage[];
  isTyping: boolean;
  error: string | null;
  quizContext: AdvisorQuizContext | null;
  suggestedPrompts: readonly string[];
  sendMessage: (rawText: string) => Promise<void>;
  seedFromQuiz: (context: AdvisorQuizContext) => void;
  resetChat: () => void;
}

export function useAdvisorChat(onlyImmediateStock: boolean): UseAdvisorChatResult {
  const [messages, setMessages] = useState<AdvisorMessage[]>(() => [
    createWelcomeMessage(),
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quizContext, setQuizContext] = useState<AdvisorQuizContext | null>(null);

  const lastSeedSignatureRef = useRef<string | null>(null);
  const messagesRef = useRef<AdvisorMessage[]>(messages);
  messagesRef.current = messages;

  const seedFromQuiz = useCallback((context: AdvisorQuizContext) => {
    setQuizContext(context);
    const signature = context.topProducts.map((p) => p.id).join('|');
    if (signature && lastSeedSignatureRef.current === signature) {
      return;
    }
    lastSeedSignatureRef.current = signature;
    setMessages((prev) => [...prev, createQuizBridgeMessage(context)]);
    setError(null);
  }, []);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isTyping) return;

      const userMsg: AdvisorMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      };

      const nextHistory = [...messagesRef.current, userMsg];
      setMessages(nextHistory);
      setIsTyping(true);
      setError(null);

      try {
        const response = await sendAdvisorMessage({
          history: nextHistory,
          userMessage: trimmed,
          onlyImmediateStock,
          quizContext,
        });

        const assistantMsg: AdvisorMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: response.reply,
          recommendedProducts: response.recommendedProducts,
          quickReplies: response.quickReplies,
          createdAt: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : 'No pudimos recibir respuesta de la asesora. Intentá nuevamente.',
        );
      } finally {
        setIsTyping(false);
      }
    },
    [isTyping, onlyImmediateStock, quizContext],
  );

  const resetChat = useCallback(() => {
    lastSeedSignatureRef.current = null;
    setQuizContext(null);
    setError(null);
    setIsTyping(false);
    setMessages([createWelcomeMessage()]);
  }, []);

  return {
    messages,
    isTyping,
    error,
    quizContext,
    suggestedPrompts: INITIAL_SUGGESTED_PROMPTS,
    sendMessage,
    seedFromQuiz,
    resetChat,
  };
}

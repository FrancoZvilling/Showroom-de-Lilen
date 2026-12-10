import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  ChevronRight,
  RotateCcw,
  SendHorizontal,
  Sparkles,
} from 'lucide-react';
import type { UseAdvisorChatResult } from '@/hooks/useAdvisorChat';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import type { ProductWithDetails } from '@/types';
import {
  formatArsPrice,
  getDefaultVariant,
  getVariantImageUrl,
} from '@/utils/productHelpers';

interface AdvisorChatPanelProps {
  chat: UseAdvisorChatResult;
  onSelectProduct: (product: ProductWithDetails) => void;
  embedded?: boolean;
}

/**
 * Renderiza texto seguro soportando segmentos en **negrita** sin usar HTML crudo.
 */
function FormattedMessageText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={index} className="font-semibold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}

export function AdvisorChatPanel({
  chat,
  onSelectProduct,
  embedded = false,
}: AdvisorChatPanelProps) {
  const [draft, setDraft] = useState('');
  const onlyImmediateStock = usePreferencesStore((state) => state.onlyImmediateStock);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll suave al llegar un nuevo mensaje o al empezar a escribir
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [chat.messages.length, chat.isTyping]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || chat.isTyping) return;
    setDraft('');
    void chat.sendMessage(trimmed);
  };

  const handleQuickPrompt = (prompt: string) => {
    if (chat.isTyping) return;
    void chat.sendMessage(prompt);
  };

  const hasConversation = chat.messages.length > 1;
  const lastAssistantMessage = [...chat.messages]
    .reverse()
    .find((msg) => msg.role === 'assistant');
  const activeQuickReplies =
    !chat.isTyping && lastAssistantMessage?.quickReplies?.length
      ? lastAssistantMessage.quickReplies
      : [];

  return (
    <section
      aria-label="Chat con la Asesora Virtual de Showroom de Lilen"
      className={
        embedded
          ? 'flex flex-col overflow-hidden bg-pure'
          : 'flex flex-col overflow-hidden rounded-3xl border border-sand-deep bg-pure shadow-boutique a11y-surface'
      }
    >
      {/* Cabecera Concierge Boutique */}
      <div className="flex items-center justify-between gap-3 border-b border-sand bg-gradient-to-r from-pure via-ivory to-sand/55 px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/55 bg-ivory shadow-xs">
            <span className="font-script text-2xl leading-none text-gold">L</span>
            <span
              aria-hidden="true"
              className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-pure bg-sage"
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate font-serif text-xl font-semibold leading-none text-charcoal">
                Lilen · Asesora
              </h2>
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold" />
            </div>
            <p className="mt-1 truncate text-[11px] text-charcoal/70 a11y-muted">
              Perfumes, tonos, cuidado de piel y regalos
            </p>
          </div>
        </div>

        {hasConversation && (
          <button
            type="button"
            onClick={chat.resetChat}
            aria-label="Iniciar nueva conversación"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sand-deep bg-pure px-3 py-1.5 text-[11px] font-semibold text-charcoal/80 hover:bg-sand/50 transition-colors a11y-surface"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Nueva</span>
          </button>
        )}
      </div>

      {/* Indicador sutil si hay contexto importado del Quiz */}
      {chat.quizContext && (
        <div className="flex items-center gap-2 border-b border-sand bg-ivory px-4 py-2 text-[11px] text-charcoal/80">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold" />
          <span>
            Usando tus resultados del <strong>Quiz Guiado</strong> como referencia.
          </span>
        </div>
      )}

      {/* Hilo scrollable de mensajes */}
      <div className="max-h-[430px] min-h-[300px] flex-1 space-y-3.5 overflow-y-auto bg-ivory/60 px-3.5 py-4">
        {chat.messages.map((message) => {
          const isUser = message.role === 'user';

          return (
            <div
              key={message.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-[0_2px_10px_rgba(44,42,41,0.05)] ${
                  isUser
                    ? 'rounded-tr-sm bg-rose text-pure a11y-cta'
                    : 'rounded-tl-sm border border-sand-deep bg-pure text-charcoal a11y-surface'
                }`}
              >
                <FormattedMessageText text={message.content} />
              </div>

              {/* Mini-tarjetas de productos recomendados dentro del chat */}
              {!isUser &&
                message.recommendedProducts &&
                message.recommendedProducts.length > 0 && (
                  <div className="mt-2 w-full max-w-[94%] space-y-2">
                    {message.recommendedProducts.map((product) => {
                      const variant = getDefaultVariant(product, onlyImmediateStock);
                      const isImmediate = variant.immediate_stock > 0;

                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="flex w-full items-center gap-2.5 rounded-2xl border border-sand-deep bg-pure p-2.5 text-left shadow-xs transition-transform active:scale-[0.99] hover:border-gold/70 a11y-surface"
                        >
                          <img
                            src={getVariantImageUrl(product, variant)}
                            alt={product.name}
                            loading="lazy"
                            className="h-14 w-14 shrink-0 rounded-xl border border-sand bg-ivory object-cover"
                          />

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="rounded-full bg-sand/75 px-2 py-0.5 text-[10px] font-semibold text-charcoal">
                                {product.brand.name}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  isImmediate
                                    ? 'bg-sage/15 text-sage a11y-price'
                                    : 'bg-sand/60 text-charcoal/80'
                                }`}
                              >
                                {isImmediate ? 'Stock hoy' : 'Por pedido'}
                              </span>
                            </div>

                            <p className="mt-1 truncate font-serif text-base font-semibold leading-snug text-charcoal">
                              {product.name}
                            </p>

                            <div className="mt-0.5 flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-sage a11y-price">
                                {formatArsPrice(variant.price)}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-rose">
                                <span>Ver detalle</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
            </div>
          );
        })}

        {/* Indicador delicado de escritura */}
        {chat.isTyping && (
          <div className="flex items-start" aria-live="polite">
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-sand-deep bg-pure px-3.5 py-2.5 text-xs text-charcoal/70 shadow-xs">
              <span>Lilen está buscando opciones</span>
              <span className="inline-flex gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        )}

        {/* Estado Error */}
        {chat.error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose/45 bg-rose/10 px-3.5 py-2.5 text-xs font-medium text-charcoal"
          >
            {chat.error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chips de preguntas sugeridas */}
      {activeQuickReplies.length > 0 && (
        <div className="border-t border-sand bg-pure/95 px-3.5 pt-2.5 pb-1">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 no-scrollbar">
            {activeQuickReplies.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleQuickPrompt(prompt)}
                className="shrink-0 rounded-full border border-gold/55 bg-ivory px-3 py-1.5 text-[11px] font-semibold text-charcoal hover:bg-sand/60 active:scale-95 transition-transform a11y-surface"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Composer / Input de consulta */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-sand bg-pure px-3.5 pt-2.5 pb-3 space-y-2"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Escribí tu consulta (ej. perfume dulce...)"
            aria-label="Escribí tu consulta para la Asesora Virtual"
            disabled={chat.isTyping}
            className="min-w-0 flex-1 rounded-full border border-sand-deep bg-ivory px-4 py-2.5 text-sm text-charcoal placeholder:text-charcoal/50 focus:border-gold focus:bg-pure focus:outline-none disabled:opacity-60 a11y-surface"
          />

          <button
            type="submit"
            disabled={chat.isTyping || draft.trim().length === 0}
            aria-label="Enviar mensaje"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose text-pure shadow-xs hover:bg-rose-hover disabled:bg-sand-deep disabled:text-charcoal/45 transition-colors a11y-cta"
          >
            <SendHorizontal className="h-4 w-4" />
          </button>
        </div>

        <p className="px-1 text-center text-[10px] text-charcoal/55 a11y-muted">
          Asistente conectado al catálogo del showroom · Listo para integrar IA por API
        </p>
      </form>
    </section>
  );
}

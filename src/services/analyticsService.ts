import { getDataSource, getSupabaseClient } from '@/services/supabaseClient';
import type { AnalyticsEvent, AnalyticsEventInput } from '@/types';

const localEventBuffer: AnalyticsEvent[] = [];

export async function trackEvent(input: AnalyticsEventInput): Promise<void> {
  const event: AnalyticsEvent = {
    id: crypto.randomUUID(),
    event_type: input.event_type,
    brand_id: input.brand_id ?? null,
    product_id: input.product_id ?? null,
    metadata: input.metadata ?? {},
    created_at: new Date().toISOString(),
  };

  if (getDataSource() === 'mock') {
    localEventBuffer.push(event);
    return;
  }

  const client = getSupabaseClient();
  if (!client) return;

  const { error } = await client.from('analytics_events').insert({
    event_type: event.event_type,
    brand_id: event.brand_id,
    product_id: event.product_id,
    metadata: event.metadata,
  });

  if (error) {
    console.warn('[analyticsService] No se pudo registrar el evento:', error.message);
  }
}

export function getLocalTrackedEvents(): readonly AnalyticsEvent[] {
  return localEventBuffer;
}

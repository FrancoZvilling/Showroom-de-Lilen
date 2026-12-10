import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { DataSourceMode } from '@/types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Permite trabajar 100% local con mocks durante el desarrollo de Fase 1A
 * y alternar a Supabase sin modificar componentes ni hooks.
 */
export function getDataSource(): DataSourceMode {
  const configured = import.meta.env.VITE_DATA_SOURCE;
  if (configured === 'supabase' && isSupabaseConfigured) {
    return 'supabase';
  }
  return 'mock';
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey);
  }
  return cachedClient;
}

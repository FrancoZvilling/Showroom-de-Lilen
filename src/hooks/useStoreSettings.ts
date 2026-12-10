import { useEffect, useState } from 'react';
import { getStoreSettings } from '@/services/catalogService';
import type { StoreSettingsMap } from '@/types';

interface UseStoreSettingsResult {
  settings: StoreSettingsMap | null;
  loading: boolean;
  error: string | null;
}

export function useStoreSettings(): UseStoreSettingsResult {
  const [settings, setSettings] = useState<StoreSettingsMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getStoreSettings()
      .then((data) => {
        if (!active) return;
        setSettings(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'No pudimos cargar la configuración del showroom.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { settings, loading, error };
}

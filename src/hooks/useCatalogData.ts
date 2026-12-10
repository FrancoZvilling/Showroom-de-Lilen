import { useCallback, useEffect, useState } from 'react';
import {
  getActiveBrands,
  getActiveCycles,
  getProducts,
} from '@/services/catalogService';
import type {
  Brand,
  CycleWithBrand,
  ProductQueryFilters,
  ProductWithDetails,
} from '@/types';

interface AsyncResult<T> {
  data: T;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useBrands(): AsyncResult<Brand[]> {
  const [data, setData] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);

    getActiveBrands()
      .then((brands) => {
        if (!active) return;
        setData(brands);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'No pudimos cargar las marcas.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tick]);

  return { data, loading, error, reload };
}

export function useActiveCycles(): AsyncResult<CycleWithBrand[]> {
  const [data, setData] = useState<CycleWithBrand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);

    getActiveCycles()
      .then((cycles) => {
        if (!active) return;
        setData(cycles);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'No pudimos cargar los ciclos activos.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tick]);

  return { data, loading, error, reload };
}

export function useProducts(
  filters: ProductQueryFilters = {},
): AsyncResult<ProductWithDetails[]> {
  const [data, setData] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((n) => n + 1), []);

  const {
    brandSlug,
    brandId,
    category,
    onlyImmediateStock,
    onlyCyclePromos,
    onlyComboEligible,
    comboRole,
    searchQuery,
  } = filters;

  useEffect(() => {
    let active = true;
    setLoading(true);

    getProducts({
      brandSlug,
      brandId,
      category,
      onlyImmediateStock,
      onlyCyclePromos,
      onlyComboEligible,
      comboRole,
      searchQuery,
    })
      .then((products) => {
        if (!active) return;
        setData(products);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'No pudimos cargar los productos del catálogo.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    brandSlug,
    brandId,
    category,
    onlyImmediateStock,
    onlyCyclePromos,
    onlyComboEligible,
    comboRole,
    searchQuery,
    tick,
  ]);

  return { data, loading, error, reload };
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

function computeCountdown(targetIso: string | null): CountdownParts {
  if (!targetIso) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }
  const diffMs = Date.parse(targetIso) - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isExpired: false };
}

export function useCountdown(targetIso: string | null): CountdownParts {
  const [parts, setParts] = useState<CountdownParts>(() => computeCountdown(targetIso));

  useEffect(() => {
    setParts(computeCountdown(targetIso));
    if (!targetIso) return;

    const intervalId = window.setInterval(() => {
      setParts(computeCountdown(targetIso));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [targetIso]);

  return parts;
}

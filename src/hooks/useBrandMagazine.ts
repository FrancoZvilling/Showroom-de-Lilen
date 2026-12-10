import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getActiveCycleByBrandId,
  getBrandBySlug,
  getProducts,
} from '@/services/catalogService';
import type {
  Brand,
  Cycle,
  ProductCategory,
  ProductWithDetails,
} from '@/types';
import { hasImmediateStock } from '@/utils/productHelpers';

export type MagazinePageType = 'cover' | 'featured' | 'category';

export interface MagazinePage {
  id: string;
  type: MagazinePageType;
  navLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  category?: ProductCategory;
  products: ProductWithDetails[];
}

const CATEGORY_ORDER: ProductCategory[] = [
  'perfumeria',
  'skincare',
  'maquillaje',
  'cuerpo',
  'regalos',
  'otros',
];

const CATEGORY_META: Record<
  ProductCategory,
  { label: string; subtitle: string }
> = {
  perfumeria: {
    label: 'Perfumería',
    subtitle: 'Fragancias, eau de parfum y body mists para cada momento.',
  },
  skincare: {
    label: 'Skincare',
    subtitle: 'Tratamientos faciales pensados para iluminar y cuidar tu piel.',
  },
  maquillaje: {
    label: 'Maquillaje',
    subtitle: 'Texturas cómodas y tonos versátiles para realzar tu estilo.',
  },
  cuerpo: {
    label: 'Cuerpo',
    subtitle: 'Hidratación sensorial y rituales diarios de bienestar.',
  },
  regalos: {
    label: 'Regalos',
    subtitle: 'Presentaciones boutique y detalles listos para emocionar.',
  },
  otros: {
    label: 'Otros elegidos',
    subtitle: 'Complementos seleccionados del showroom.',
  },
};

export interface UseBrandMagazineResult {
  brand: Brand | null;
  cycle: Cycle | null;
  products: ProductWithDetails[];
  pages: MagazinePage[];
  immediateCount: number;
  promoCount: number;
  loading: boolean;
  error: string | null;
  notFound: boolean;
  reload: () => void;
}

export function useBrandMagazine(
  slug: string | undefined,
  onlyImmediateStock: boolean,
): UseBrandMagazineResult {
  const [brand, setBrand] = useState<Brand | null>(null);
  const [cycle, setCycle] = useState<Cycle | null>(null);
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setNotFound(false);

    async function load() {
      try {
        const foundBrand = await getBrandBySlug(slug ?? '');
        if (!active) return;

        if (!foundBrand) {
          setBrand(null);
          setCycle(null);
          setProducts([]);
          setNotFound(true);
          setError(null);
          return;
        }

        const [activeCycle, brandProducts] = await Promise.all([
          getActiveCycleByBrandId(foundBrand.id),
          getProducts({
            brandId: foundBrand.id,
            onlyImmediateStock,
          }),
        ]);

        if (!active) return;
        setBrand(foundBrand);
        setCycle(activeCycle);
        setProducts(brandProducts);
        setError(null);
      } catch (err: unknown) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'No pudimos abrir la revista de esta marca.',
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [slug, onlyImmediateStock, tick]);

  const immediateCount = useMemo(
    () => products.filter((product) => hasImmediateStock(product)).length,
    [products],
  );

  const promoProducts = useMemo(
    () => products.filter((product) => product.is_cycle_promo),
    [products],
  );

  const pages = useMemo<MagazinePage[]>(() => {
    if (!brand) return [];

    const result: MagazinePage[] = [
      {
        id: 'cover',
        type: 'cover',
        navLabel: 'Portada',
        eyebrow: cycle ? `${cycle.name} · Edición Vigente` : 'Edición Showroom',
        title: brand.name,
        subtitle: brand.tagline,
        products: [],
      },
    ];

    if (promoProducts.length > 0) {
      result.push({
        id: 'featured',
        type: 'featured',
        navLabel: 'Destacados',
        eyebrow: cycle ? `Ofertas de ${cycle.name}` : 'Selección Especial',
        title: 'Destacados del Ciclo',
        subtitle: 'Elegidos con precio promocional y disponibilidad prioritaria.',
        products: promoProducts,
      });
    }

    for (const category of CATEGORY_ORDER) {
      const inCategory = products.filter((product) => product.category === category);
      if (inCategory.length === 0) continue;
      const meta = CATEGORY_META[category];
      result.push({
        id: `cat-${category}`,
        type: 'category',
        navLabel: meta.label,
        eyebrow: `${brand.name} · ${meta.label}`,
        title: meta.label,
        subtitle: meta.subtitle,
        category,
        products: inCategory,
      });
    }

    return result;
  }, [brand, cycle, products, promoProducts]);

  return {
    brand,
    cycle,
    products,
    pages,
    immediateCount,
    promoCount: promoProducts.length,
    loading,
    error,
    notFound,
    reload,
  };
}

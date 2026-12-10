import {
  Droplets,
  Flame,
  Flower2,
  Leaf,
  Sparkles,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import type {
  OlfactoryFamily,
  ProductCategory,
  ProductSensoryProfile,
  SensoryOccasion,
  SkinType,
} from '@/types';

interface SensoryCardBlockProps {
  profile: ProductSensoryProfile;
  category: ProductCategory;
}

const INTENSITY_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Sutil',
  2: 'Suave',
  3: 'Moderada',
  4: 'Intensa',
  5: 'Envolvente',
};

const OCCASION_LABELS: Record<SensoryOccasion, string> = {
  dia: 'Ideal de día',
  noche: 'Ideal de noche',
  versatil: 'Versátil · Día y noche',
};

const FAMILY_LABELS: Record<OlfactoryFamily, string> = {
  floral: 'Familia Floral',
  frutal: 'Familia Frutal',
  dulce: 'Familia Dulce',
  amaderada: 'Familia Amaderada',
  citrica: 'Familia Cítrica',
  oriental: 'Familia Oriental',
  fresca: 'Familia Fresca',
};

const SKIN_TYPE_LABELS: Record<SkinType, string> = {
  seca: 'Piel seca',
  mixta: 'Piel mixta',
  grasa: 'Piel grasa',
  sensible: 'Piel sensible',
  todo_tipo: 'Todo tipo de piel',
};

function getWarmSectionTitle(category: ProductCategory): string {
  switch (category) {
    case 'perfumeria':
      return '¿A qué huele?';
    case 'skincare':
    case 'cuerpo':
      return 'Textura y beneficios';
    case 'maquillaje':
    case 'regalos':
    case 'otros':
    default:
      return 'Acabado y detalles';
  }
}

function getNotesHeading(category: ProductCategory): string {
  switch (category) {
    case 'perfumeria':
      return 'Notas principales';
    case 'skincare':
    case 'cuerpo':
      return 'Ingredientes y beneficios clave';
    default:
      return 'Detalles clave';
  }
}

function resolveNoteIcon(note: string, category: ProductCategory): LucideIcon {
  const n = note
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (/(flor|rosa|jazmin|lirio|peonia|orquidea|fresia|muguet|nardo|paramela)/.test(n)) {
    return Flower2;
  }
  if (/(agua|acuosa|hidrata|hialuronico|serum|gel|aceite|bruma|oil|absorcion)/.test(n)) {
    return Droplets;
  }
  if (/(hoja|musgo|pachuli|madera|oud|sandalo|copaiba|castana|fevillea|prebiotico|quinoa|almendra|manteca)/.test(n)) {
    return Leaf;
  }
  if (/(naranja|citric|vitamina c|sol|glow|luminos|durazno|maracuya|ciruela|mora|uva|grosella)/.test(n)) {
    return Sun;
  }
  if (/(pimienta|ambar|vainilla|cafe|praline|tonka|almizcle|intensa|calida)/.test(n)) {
    return Flame;
  }

  if (category === 'perfumeria') return Flower2;
  if (category === 'skincare' || category === 'cuerpo') return Droplets;
  return Sparkles;
}

export function SensoryCardBlock({ profile, category }: SensoryCardBlockProps) {
  const levels = [1, 2, 3, 4, 5] as const;
  const warmTitle = getWarmSectionTitle(category);
  const notesHeading = getNotesHeading(category);

  return (
    <section
      aria-label={warmTitle}
      className="rounded-2xl border border-sand-deep bg-ivory p-4 space-y-3.5 a11y-surface"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif text-lg font-semibold leading-none text-charcoal">
          {warmTitle}
        </h3>
        <span className="rounded-full bg-pure px-2.5 py-0.5 text-[11px] font-medium text-charcoal/80 border border-sand">
          {OCCASION_LABELS[profile.occasion]}
        </span>
      </div>

      {/* Barra visual de intensidad / duración (1 a 5) */}
      <div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-charcoal/80 a11y-muted">
            Intensidad y duración
          </span>
          <span className="font-semibold text-charcoal">
            {profile.intensity}/5 · {INTENSITY_LABELS[profile.intensity]}
          </span>
        </div>
        <div
          role="meter"
          aria-label="Intensidad y duración"
          aria-valuemin={1}
          aria-valuemax={5}
          aria-valuenow={profile.intensity}
          className="mt-1.5 grid grid-cols-5 gap-1.5"
        >
          {levels.map((level) => {
            const isFilled = level <= profile.intensity;
            return (
              <span
                key={level}
                className={`h-2 rounded-full transition-colors ${
                  isFilled ? 'bg-gold' : 'bg-sand-deep/70'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Familia olfativa o tipo de piel */}
      {(profile.olfactory_family || profile.skin_type) && (
        <div className="flex flex-wrap gap-1.5">
          {profile.olfactory_family && (
            <span className="rounded-full bg-sand/70 px-3 py-1 text-[11px] font-semibold text-charcoal">
              {FAMILY_LABELS[profile.olfactory_family]}
            </span>
          )}
          {profile.skin_type && (
            <span className="rounded-full bg-sage/15 px-3 py-1 text-[11px] font-semibold text-sage a11y-price">
              {SKIN_TYPE_LABELS[profile.skin_type]}
            </span>
          )}
        </div>
      )}

      {/* Badges visuales de notas olfativas o ingredientes clave */}
      {profile.notes.length > 0 && (
        <div>
          <p className="text-[11px] font-medium text-charcoal/70 a11y-muted">
            {notesHeading}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {profile.notes.map((note) => {
              const NoteIcon = resolveNoteIcon(note, category);
              return (
                <span
                  key={note}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sand-deep bg-pure px-2.5 py-1 text-[11px] font-medium text-charcoal shadow-[0_1px_4px_rgba(44,42,41,0.04)] a11y-surface"
                >
                  <NoteIcon
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 text-gold"
                  />
                  <span>{note}</span>
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Bloque "Si te gusta X, probá este" */}
      {profile.similar_to_text && (
        <div className="rounded-xl border border-gold/35 bg-pure px-3.5 py-2.5">
          <div className="flex items-start gap-2">
            <Sparkles
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-gold"
            />
            <div>
              <p className="text-[11px] font-semibold text-gold">
                Consejo de Lilen · Si te gusta…
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-charcoal/85 a11y-muted">
                {profile.similar_to_text}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

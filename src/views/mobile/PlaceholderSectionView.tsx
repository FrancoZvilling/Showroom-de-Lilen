import { Link } from 'react-router-dom';

interface PlaceholderSectionViewProps {
  eyebrow: string;
  title: string;
  description: string;
  nextStepNote: string;
}

export function PlaceholderSectionView({
  eyebrow,
  title,
  description,
  nextStepNote,
}: PlaceholderSectionViewProps) {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-sand-deep bg-pure p-6 shadow-boutique a11y-surface">
        <span className="inline-block rounded-full bg-sand px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
          {eyebrow}
        </span>
        <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-charcoal">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/75 a11y-muted">
          {description}
        </p>
        <p className="mt-4 rounded-xl bg-ivory px-3.5 py-2.5 text-xs text-sage font-medium border border-sand a11y-price">
          {nextStepNote}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Link
          to="/marcas"
          className="rounded-2xl border border-sand-deep bg-sand/50 px-4 py-3 text-center text-xs font-semibold text-charcoal hover:bg-sand transition-colors a11y-surface"
        >
          Ver Marcas
        </Link>
        <Link
          to="/combos"
          className="rounded-2xl border border-sand-deep bg-sand/50 px-4 py-3 text-center text-xs font-semibold text-charcoal hover:bg-sand transition-colors a11y-surface"
        >
          Armar Combo
        </Link>
      </div>
    </section>
  );
}

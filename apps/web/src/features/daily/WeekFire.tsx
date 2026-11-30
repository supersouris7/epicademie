import type { Fire } from '@epicademie/shared';

const DAYS = 7;

/** Feu de la semaine : sept bûches, allumées au fil des jours joués (complet à `goal`). */
export function WeekFire({ fire }: { readonly fire: Fire }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="font-bold">
        Feu de la semaine : {fire.logs}/{fire.goal}
      </span>
      <span className="flex gap-1" aria-hidden>
        {Array.from({ length: DAYS }, (_, i) => (
          <span
            key={i}
            className={`border-outline flex h-6 w-6 items-center justify-center rounded-md border-2 text-sm ${i < fire.logs ? 'bg-gold' : 'bg-surface-2'}`}
          >
            {i < fire.logs ? '🔥' : ''}
          </span>
        ))}
      </span>
      {fire.complete && (
        <span className="font-display text-lg tracking-wide">
          <span aria-hidden>🏆 </span>Feu complet !
        </span>
      )}
    </div>
  );
}

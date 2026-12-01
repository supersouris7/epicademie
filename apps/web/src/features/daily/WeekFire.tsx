import type { ReactNode } from 'react';
import type { WeekDay } from '@epicademie/shared';
import { Flame } from './Flame.tsx';

/** Une pastille par nombre de jours joués. */
const STEPS = [1, 2, 3, 4, 5, 6, 7] as const;
/** Côté de la flamme : un peu plus grande que la pastille, et grandit avec le texte (grand écran). */
const FLAME_SIZE = '2.75rem';
/** Trait : au milieu de la rangée des pastilles, du centre de la première à celui de la dernière. */
const TRACK = 'absolute top-5 left-4 -translate-y-1/2';

/**
 * Feu de la semaine en barre de progression : un trait fin qui s'élargit en sept pastilles, une par jour
 * joué dans la semaine (peu importe lesquels), jaunes jusqu'au nombre atteint, où la flamme est posée.
 * Les récompenses sont au-dessus de la pastille de leur nombre de jours. Téléphone tenu droit : aucun
 * texte. Un jour sans partie n'est jamais annoncé comme perdu.
 */
export function WeekFire({
  week,
  rewards,
}: {
  readonly week: readonly WeekDay[];
  /** Récompense à montrer, par nombre de jours (1 à 7). */
  readonly rewards: Readonly<Record<number, ReactNode>>;
}) {
  const played = week.filter((d) => d.played).length;
  const count = `${played} ${played > 1 ? 'jours joués' : 'jour joué'}`;
  // Aucun jour joué : pas de flamme ; sa place (animation d'ouverture) est la première pastille.
  const place = Math.max(played - 1, 0);
  return (
    <div>
      {/* Même répartition que les pastilles : chaque récompense est centrée sur la sienne. */}
      <div className="phone:h-10 flex h-12 justify-between">
        {STEPS.map((days) => (
          <div key={days} className="flex w-8 justify-center">
            {rewards[days]}
          </div>
        ))}
      </div>
      {/* Contours noirs (z-0), traits (z-10), puis cœurs des pastilles (z-20) : une seule forme. */}
      <div className="relative">
        <span aria-hidden className={`${TRACK} bg-outline right-4 h-3 rounded-full`} />
        <span aria-hidden className={`${TRACK} bg-locked-text right-4 z-10 h-1.5`} />
        {played > 1 && (
          <span
            aria-hidden
            data-testid="fire-fill"
            className={`${TRACK} bg-gold z-10 h-1.5`}
            style={{ width: `calc((100% - 2rem) * ${played - 1} / 6)` }}
          />
        )}
        <ol aria-label={`Feu de la semaine : ${count}`} className="flex justify-between">
          {STEPS.map((days, i) => (
            <li
              key={days}
              aria-label={`${days} ${days > 1 ? 'jours' : 'jour'} : ${days <= played ? 'atteint' : 'pas encore'}`}
              className="relative flex h-10 w-8 items-center justify-center"
            >
              <span aria-hidden className="bg-outline absolute h-6 w-6 rounded-full" />
              <span
                aria-hidden
                data-testid="fire-pill"
                className={`z-20 block h-4.5 w-4.5 rounded-full ${days <= played ? 'bg-gold' : 'bg-locked-text'}`}
              />
              {i === place && (
                <span
                  data-flame-target
                  className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
                >
                  {played > 0 ? (
                    <Flame size={FLAME_SIZE} days={played} />
                  ) : (
                    <span className="block" style={{ width: FLAME_SIZE, height: FLAME_SIZE }} />
                  )}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
      {/* Doublon visuel du nom de la liste : masqué aux lecteurs d'écran. */}
      <p aria-hidden className="phone:hidden text-muted text-center text-sm leading-5 font-bold">
        {played} {played > 1 ? 'jours' : 'jour'} cette semaine
      </p>
    </div>
  );
}

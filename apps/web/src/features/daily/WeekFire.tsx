import type { ReactNode } from 'react';
import type { WeekDay } from '@epicademie/shared';
import { Flame } from './Flame.tsx';

const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;
const NAMES = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'] as const;
/** Côté de la flamme : un peu plus grande que la pastille, et grandit avec le texte (grand écran). */
const FLAME_SIZE = '2.75rem';
/** Trait : au milieu de la rangée des pastilles, du centre de la première à celui de la dernière. */
const TRACK = 'absolute top-5 left-4 -translate-y-1/2';

/**
 * Feu de la semaine en barre de progression : un trait fin qui s'élargit en sept pastilles, du lundi au
 * dimanche, grise puis jaune jusqu'au dernier jour joué, où la flamme est posée. Les récompenses sont
 * au-dessus de la pastille de leur nombre de jours. Téléphone tenu droit : ni lettres ni texte. Un jour
 * sans partie n'est jamais annoncé comme perdu.
 */
export function WeekFire({
  week,
  today,
  rewards,
}: {
  readonly week: readonly WeekDay[];
  readonly today: string;
  /** Récompense à montrer, par nombre de jours (1 à 7). */
  readonly rewards: Readonly<Record<number, ReactNode>>;
}) {
  const played = week.filter((d) => d.played).length;
  const last = week.findLastIndex((d) => d.played);
  // Aucun jour joué : pas de flamme ; sa place (animation d'ouverture) est celle du jour.
  const place = last >= 0 ? last : week.findIndex((d) => d.day === today);
  return (
    <div>
      {/* Même répartition que les pastilles : chaque récompense est centrée sur la sienne. */}
      <div className="phone:h-10 flex h-12 justify-between">
        {NAMES.map((name, i) => (
          <div key={name} className="flex w-8 justify-center">
            {rewards[i + 1]}
          </div>
        ))}
      </div>
      {/* Contours noirs (z-0), traits (z-10), puis cœurs des pastilles (z-20) : une seule forme. */}
      <div className="relative">
        <span aria-hidden className={`${TRACK} bg-outline right-4 h-3 rounded-full`} />
        <span aria-hidden className={`${TRACK} bg-locked-text right-4 z-10 h-1.5`} />
        {last > 0 && (
          <span
            aria-hidden
            data-testid="fire-fill"
            className={`${TRACK} bg-gold z-10 h-1.5`}
            style={{ width: `calc((100% - 2rem) * ${last} / 6)` }}
          />
        )}
        <ol
          aria-label={`Feu de la semaine : ${played} ${played > 1 ? 'jours joués' : 'jour joué'}`}
          className="flex justify-between"
        >
          {week.map((d, i) => (
            <li
              key={d.day}
              aria-label={`${NAMES[i]} : ${d.played ? 'joué' : 'pas allumé'}`}
              aria-current={d.day === today ? 'date' : undefined}
              className="flex w-8 flex-col items-center"
            >
              <span className="relative flex h-10 w-full items-center justify-center">
                <span aria-hidden className="bg-outline absolute h-6 w-6 rounded-full" />
                <span
                  aria-hidden
                  data-testid="fire-pill"
                  className={`z-20 block h-4.5 w-4.5 rounded-full ${i <= last ? 'bg-gold' : 'bg-locked-text'}`}
                />
                {i === place && (
                  <span
                    data-flame-target
                    className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
                  >
                    {d.played ? (
                      <Flame size={FLAME_SIZE} days={played} />
                    ) : (
                      <span className="block" style={{ width: FLAME_SIZE, height: FLAME_SIZE }} />
                    )}
                  </span>
                )}
              </span>
              <span
                aria-hidden
                className={`phone:hidden text-sm leading-5 font-bold ${d.day === today ? '' : 'text-muted'}`}
              >
                {LETTERS[i]}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

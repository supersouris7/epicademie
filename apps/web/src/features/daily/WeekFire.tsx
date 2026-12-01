import type { WeekDay } from '@epicademie/shared';
import { Flame } from './Flame.tsx';
import { flameLook } from './flameLook.ts';

const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;
const NAMES = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'] as const;
/** Taille de la flamme d'une semaine complète, en pixels. */
const FLAME_SIZE = 64;

/**
 * Feu de la semaine en plan de métro : une ligne, sept stations du lundi au dimanche, allumées les
 * jours joués ; la flamme est posée sur le dernier d'entre eux. Un jour sans partie reste simplement
 * éteint : rien n'est annoncé comme perdu.
 */
export function WeekFire({ week, today }: { readonly week: readonly WeekDay[]; readonly today: string }) {
  const played = week.filter((d) => d.played).length;
  const last = week.findLastIndex((d) => d.played);
  // Aucun jour joué : pas de flamme ; sa place (animation d'ouverture) est celle du jour.
  const place = last >= 0 ? last : week.findIndex((d) => d.day === today);
  const size = Math.round(FLAME_SIZE * flameLook(played).scale);
  return (
    <ol
      aria-label={`Feu de la semaine : ${played} ${played > 1 ? 'jours joués' : 'jour joué'}`}
      className="relative grid grid-cols-7"
      style={{ paddingTop: FLAME_SIZE }}
    >
      {/* La ligne, du centre de la première station au centre de la dernière. */}
      <span aria-hidden className="bg-outline absolute right-[7.14%] bottom-[34px] left-[7.14%] h-1.5 rounded-full" />
      {week.map((d, i) => (
        <li
          key={d.day}
          aria-label={`${NAMES[i]} : ${d.played ? 'joué' : 'pas allumé'}`}
          aria-current={d.day === today ? 'date' : undefined}
          className="relative flex flex-col items-center gap-1"
        >
          {i === place && (
            <span data-flame-target className="absolute bottom-[calc(100%-4px)] left-1/2 -translate-x-1/2">
              {d.played ? (
                <Flame size={size} days={played} />
              ) : (
                <span className="block" style={{ width: size, height: size }} />
              )}
            </span>
          )}
          <span
            aria-hidden
            className={`border-outline z-10 block h-5 w-5 rounded-full border-3 ${d.played ? 'bg-gold' : 'bg-surface-2'} ${d.day === today ? 'ring-2 ring-white' : ''}`}
          />
          <span aria-hidden className={`text-sm leading-5 font-bold ${d.day === today ? '' : 'text-muted'}`}>
            {LETTERS[i]}
          </span>
        </li>
      ))}
    </ol>
  );
}

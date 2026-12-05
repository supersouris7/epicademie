import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { Flame } from './Flame.tsx';
import { playedMonthQuery } from './api.ts';

const WEEKDAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];

/** Mois (`AAAA-MM`) décalé de `delta` mois. */
function shiftMonth(month: string, delta: number): string {
  const [y = 0, m = 1] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Cases du mois : des blancs (lundi en premier) puis les jours `AAAA-MM-JJ`. */
function monthCells(month: string): (string | null)[] {
  const [y = 0, m = 1] = month.split('-').map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ];
}

const monthName = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayName = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', timeZone: 'UTC' });

/**
 * Calendrier des activités : le mois en cours (mois précédent / suivant), un feu sur chaque jour joué,
 * aujourd'hui entouré. Les jours viennent du serveur ; rien n'est annoncé comme perdu.
 */
export function ActivityCalendar({ profileId, today }: { readonly profileId: string; readonly today: string }) {
  const current = today.slice(0, 7);
  const [month, setMonth] = useState(current);
  const { data } = useQuery(playedMonthQuery(profileId, month));
  const played = new Set(data?.month === month ? data.days : []);
  const count = played.size;
  return (
    <section aria-labelledby="calendrier" className="cartoon bg-surface flex flex-col gap-2 p-3">
      <div className="flex items-center justify-between gap-2">
        <GameButton
          variant="surface"
          size="sm"
          className="w-11 px-0! text-3xl!"
          aria-label="Mois précédent"
          onClick={() => setMonth(shiftMonth(month, -1))}
        >
          <span aria-hidden>‹</span>
        </GameButton>
        <h2
          id="calendrier"
          aria-live="polite"
          className="font-display text-toon text-center text-2xl tracking-wide capitalize"
        >
          {monthName(month)}
          <span className="sr-only">{` : ${count} ${count > 1 ? 'jours joués' : 'jour joué'}`}</span>
        </h2>
        <GameButton
          variant="surface"
          size="sm"
          className="w-11 px-0! text-3xl! aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          aria-label="Mois suivant"
          aria-disabled={month >= current}
          onClick={() => month < current && setMonth(shiftMonth(month, 1))}
        >
          <span aria-hidden>›</span>
        </GameButton>
      </div>
      <ul className="text-muted grid grid-cols-7 gap-1 text-center text-sm font-bold" aria-hidden>
        {WEEKDAYS.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      <ul aria-label="Jours du mois" className="grid grid-cols-7 gap-1 text-center">
        {monthCells(month).map((day, i) =>
          day === null ? (
            <li key={`vide-${i}`} aria-hidden />
          ) : (
            <li
              key={day}
              aria-label={`${dayName(day)}${played.has(day) ? ' : joué' : ''}${day === today ? ' (aujourd’hui)' : ''}`}
              aria-current={day === today ? 'date' : undefined}
              className={`bg-surface-2 relative flex aspect-square items-center justify-center rounded-lg text-base font-bold ${
                day === today ? 'border-gold border-4' : ''
              } ${day > today ? 'text-muted' : ''}`}
            >
              {played.has(day) && (
                <span aria-hidden className="absolute inset-0 flex items-center justify-center">
                  <Flame size="100%" />
                </span>
              )}
              <span aria-hidden className={played.has(day) ? 'text-toon relative z-10 mt-2' : ''}>
                {Number(day.slice(8))}
              </span>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}

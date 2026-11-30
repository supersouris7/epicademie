import { useQuery } from '@tanstack/react-query';
import type { PlayedDays as Days, WeekDay } from '@epicademie/shared';
import { ParentCard } from './ParentShell.tsx';
import { playedDaysQuery } from './queries.ts';

/** Espace parent : les jours joués par un enfant, cette semaine et la précédente. */

const weekdayName = (day: string, weekday: 'short' | 'long') =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('fr-FR', { weekday, timeZone: 'UTC' });

const daysPlayed = (week: readonly WeekDay[]) => {
  const n = week.filter((d) => d.played).length;
  return `${n} ${n > 1 ? 'jours joués' : 'jour joué'}`;
};

function Week({ days, today }: { readonly days: Days['week']; readonly today: string }) {
  return (
    <ul className="grid grid-cols-7 gap-1 text-center text-sm">
      {days.map(({ day, played }) => (
        <li
          key={day}
          aria-label={`${weekdayName(day, 'long')} : ${played ? 'joué' : day > today ? 'à venir' : 'pas de partie'}`}
          className={`flex flex-col rounded-lg py-1 ${played ? 'bg-accent font-bold text-white' : 'bg-surface-2'}`}
        >
          <span aria-hidden>{weekdayName(day, 'short')}</span>
          <span aria-hidden>{played ? '✓' : '·'}</span>
        </li>
      ))}
    </ul>
  );
}

export function PlayedDays({ profileId }: { readonly profileId: string }) {
  const { data } = useQuery(playedDaysQuery(profileId));
  if (!data) return null;
  const logs = data.week.filter((d) => d.played).length;
  return (
    <ParentCard id="jours-joues" title="Jours joués">
      <p className="font-bold">Cette semaine : {daysPlayed(data.week)}</p>
      <Week days={data.week} today={data.today} />
      <p className="text-sm">
        Feu de la semaine : {logs} sur {data.goal}. Chaque jour joué allume une bûche ; le feu repart chaque lundi.
      </p>
      <p className="text-muted text-sm">La semaine d’avant : {daysPlayed(data.previousWeek)}.</p>
    </ParentCard>
  );
}

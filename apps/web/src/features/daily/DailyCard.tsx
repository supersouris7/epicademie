import { useQuery } from '@tanstack/react-query';
import type { Profile } from '@epicademie/shared';
import { dailyQuery } from './api.ts';
import { DailyQuests } from './DailyQuests.tsx';
import { FireWeek } from './FireWeek.tsx';

/**
 * Carte du jour, en deux encadrés séparés toujours empilés (tablette/PC comme smartphone : l'un sous
 * l'autre) : le feu de la semaine (ligne « plan de métro » et objectifs), puis les missions (un
 * toucher mène au jeu qui les remplit) et le coffre du jour. Rien n'est annoncé comme perdu.
 * Dans la colonne de l'accueil (`stacked`), l'encadré remplit en plus la hauteur de la ligne.
 */
export function DailyCard({ profile, stacked = false }: { readonly profile: Profile; readonly stacked?: boolean }) {
  const { data: daily } = useQuery(dailyQuery(profile.id));
  if (!daily) return null;
  return (
    <div className={stacked ? 'flex h-full flex-col gap-4' : 'flex flex-1 flex-col gap-4'}>
      <section aria-labelledby="feu-de-la-semaine" className="cartoon bg-surface flex flex-col gap-2 p-3">
        <h2 id="feu-de-la-semaine" className="font-display text-toon text-2xl tracking-wide">
          Feu de la semaine
        </h2>
        {/* Clés : changer de profil repart d'ouvertures neuves. */}
        <FireWeek key={`feu-${profile.id}`} profileId={profile.id} day={daily.day} fire={daily.fire} />
      </section>
      <DailyQuests key={`quetes-${profile.id}`} profileId={profile.id} daily={daily} />
    </div>
  );
}

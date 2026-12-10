import { useQuery } from '@tanstack/react-query';
import type { Profile } from '@epicademie/shared';
import { dailyQuery } from './api.ts';
import { DailyQuests } from './DailyQuests.tsx';
import { StreakRow } from './StreakRow.tsx';

/**
 * Carte du jour, en deux encadrés côte à côte : la Série de feu (la barre et, à côté, le coffre
 * de la série avec son avancement), puis les missions (un toucher mène au jeu qui les remplit) avec
 * le coffre du jour à côté. Rien n'est annoncé comme perdu.
 */
export function DailyCard({ profile }: { readonly profile: Profile }) {
  const { data: daily } = useQuery(dailyQuery(profile.id));
  if (!daily) return null;
  return (
    <div className="flex flex-1 flex-col gap-4 md:grid md:grid-cols-2 md:items-start">
      <section aria-labelledby="serie-de-feu" className="cartoon bg-surface flex flex-col gap-2 p-3">
        <h2 id="serie-de-feu" className="font-display text-toon text-2xl tracking-wide">
          Série quotidienne
        </h2>
        {/* Clés : changer de profil repart d'ouvertures neuves. */}
        <StreakRow key={`serie-${profile.id}`} profileId={profile.id} day={daily.day} streak={daily.streak} />
      </section>
      <DailyQuests key={`quetes-${profile.id}`} profileId={profile.id} daily={daily} />
    </div>
  );
}

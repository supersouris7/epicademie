import { useQuery } from '@tanstack/react-query';
import type { Profile } from '@epicademie/shared';
import { dailyQuery } from './api.ts';
import { FireRow } from './DailyChests.tsx';
import { DailyQuests } from './DailyQuests.tsx';

/**
 * Carte du jour, sur l'accueil : la barre du feu de la semaine et ses récompenses, puis les missions (un
 * toucher mène au jeu qui les remplit) et le coffre du jour. Rien n'est annoncé comme perdu.
 */
export function DailyCard({ profile }: { readonly profile: Profile }) {
  const { data: daily } = useQuery(dailyQuery(profile.id));
  if (!daily) return null;
  return (
    <section
      aria-labelledby="quetes-du-jour"
      className="cartoon bg-surface flex flex-1 flex-col justify-between gap-3 p-3"
    >
      <h2 id="quetes-du-jour" className="font-display text-toon text-2xl tracking-wide">
        Quêtes du jour
      </h2>
      {/* Clés : changer de profil repart d'ouvertures neuves. */}
      <FireRow key={`feu-${profile.id}`} profileId={profile.id} daily={daily} />
      <DailyQuests key={`quetes-${profile.id}`} profileId={profile.id} daily={daily} />
    </section>
  );
}

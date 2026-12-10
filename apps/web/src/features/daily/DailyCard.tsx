import { useQuery } from '@tanstack/react-query';
import type { Profile } from '@epicademie/shared';
import { dailyQuery } from './api.ts';
import { DailyQuests } from './DailyQuests.tsx';
import { StreakRow } from './StreakRow.tsx';

/**
 * Carte du jour, en deux encadrés : la Série de feu (barre et coffres), puis les missions (un toucher
 * mène au jeu qui les remplit) et le coffre du jour. Rien n'est annoncé comme perdu.
 * Sur la page « Missions » (large), les deux encadrés passent côte à côte dès la tablette ; dans la
 * colonne de l'accueil (`stacked`), ils restent empilés et remplissent la hauteur de la ligne.
 */
export function DailyCard({ profile, stacked = false }: { readonly profile: Profile; readonly stacked?: boolean }) {
  const { data: daily } = useQuery(dailyQuery(profile.id));
  if (!daily) return null;
  return (
    <div
      className={
        stacked ? 'flex h-full flex-col gap-4' : 'flex flex-1 flex-col gap-4 md:grid md:grid-cols-2 md:items-start'
      }
    >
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

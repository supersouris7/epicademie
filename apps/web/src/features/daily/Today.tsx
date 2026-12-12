import { useQuery } from '@tanstack/react-query';
import type { Profile } from '@epicademie/shared';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { ActivityCalendar } from './ActivityCalendar.tsx';
import { dailyQuery } from './api.ts';
import { DailyCard } from './DailyCard.tsx';
import { Effort } from './Effort.tsx';

/**
 * Onglet « Missions » (refonte du menu du 02/12, à la place de « Multi ») : le feu de la semaine et les missions du
 * jour, retirés de l'accueil. Sur tablette, les deux encadrés côte à côte ; puis les efforts de la semaine ; en bas, le calendrier des activités.
 */
export function Today({ profile }: { readonly profile: Profile }) {
  const { data: daily } = useQuery(dailyQuery(profile.id));
  return (
    <PageShell title="Missions" hideTitle nav={profile}>
      {/* Bloc à sa hauteur naturelle (les encadrés ne s'étirent pas jusqu'en bas de l'écran). */}
      <div className="flex flex-col gap-4">
        <DailyCard profile={profile} />
        <Effort profileId={profile.id} />
        {daily && (
          <ActivityCalendar
            key={profile.id}
            profileId={profile.id}
            today={daily.day}
            since={profile.createdAt.slice(0, 10)}
          />
        )}
      </div>
    </PageShell>
  );
}

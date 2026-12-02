import type { Profile } from '@epicademie/shared';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { DailyCard } from './DailyCard.tsx';

/**
 * Onglet « Missions » (refonte du menu du 02/12, à la place de « Multi ») : la série de feu et les missions du
 * jour, retirées de l'accueil. Sur tablette, les deux encadrés côte à côte.
 */
export function Today({ profile }: { readonly profile: Profile }) {
  return (
    <PageShell title="Missions" hideTitle nav={profile}>
      {/* Bloc à sa hauteur naturelle (les encadrés ne s'étirent pas jusqu'en bas de l'écran). */}
      <div>
        <DailyCard profile={profile} />
      </div>
    </PageShell>
  );
}

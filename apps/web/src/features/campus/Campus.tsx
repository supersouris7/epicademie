import { useLocation, useNavigate } from 'react-router';
import type { CampusElement, CampusLevelId, CampusNode, Profile } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { ScreenSkeleton } from '../../shared/ui/Skeleton.tsx';
import { useCampus } from './api.ts';
import { CampusMap, type CampusHighlight } from './CampusMap.tsx';
import { CampusShell } from './CampusShell.tsx';

/** Message de construction (E4) : le panneau, lui, n'est posé qu'à la fin de la recherche. */
const BUILT: Record<CampusLevelId, string> = {
  n1: 'Station construite !',
  n2: 'Poste construit !',
  n3: 'Panneau financé : à toi de choisir où le poser !',
};

/** Élément construit par le financement de chaque niveau. */
const ELEMENT_OF: Record<CampusLevelId, CampusElement> = { n1: 'cabane', n2: 'poste', n3: 'panneau' };

/** Ce qui vient d'être construit (passé par l'écran de financement). */
interface BuiltState {
  readonly built?: { readonly node: CampusLevelId };
}

const isLevel = (n: CampusNode): n is CampusNode & { id: CampusLevelId } => n.id !== 'ph';

/**
 * Campus (E1) : le plan avec ses emplacements, et le bouton principal en bas (« Voir les projets » ou « Lancer : … » quand
 * un projet financé attend sa recherche). Juste après un financement (E4), l'élément construit apparaît en s'animant.
 */
export function Campus({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const { data, error } = useCampus(profile.id);
  const built = (useLocation().state as BuiltState | null)?.built;
  if (error)
    return (
      <CampusShell title="Campus" back="/hub">
        {error.message}
      </CampusShell>
    );
  if (!data) return <ScreenSkeleton />;
  const waiting = data.nodes.filter(isLevel).find((n) => n.state === 'funded');
  const element = built ? ELEMENT_OF[built.node] : undefined;
  const place = element ? data.places.find((p) => p.elements.includes(element)) : undefined;
  const highlight: CampusHighlight | undefined = element && place ? { place: place.id, element } : undefined;
  return (
    <CampusShell
      title="Campus"
      back="/hub"
      coins={data.coins}
      diamonds={data.diamonds}
      footer={
        <>
          <GameButton size="sm" variant="surface" className="w-full" onClick={() => void navigate('/campus/carnet')}>
            Carnet
          </GameButton>
          <GameButton
            size="lg"
            variant="success"
            className="w-full"
            onClick={() => void navigate(waiting ? `/campus/recherche/${waiting.id}` : '/campus/projets')}
          >
            {waiting ? (built ? 'Lancer la recherche' : `Lancer : ${waiting.stage}`) : 'Voir les projets'}
          </GameButton>
        </>
      }
    >
      <div>
        <p className="font-display text-toon text-2xl tracking-wide">Campus · {data.branch}</p>
        <p className="text-sm font-bold">{data.project}</p>
      </div>
      {built && (
        <p role="status" className="cartoon bg-gold font-display text-on-light p-2 text-center text-xl leading-tight">
          {BUILT[built.node]}
        </p>
      )}
      <CampusMap places={data.places} highlight={highlight} onOpen={() => void navigate('/campus/projets')} />
      {/* L'écran de construction (E4) garde la place pour l'annonce : le problème revient au campus. */}
      {!built && <p className="cartoon bg-surface-2 p-3 text-sm leading-snug font-bold">{data.problem}</p>}
    </CampusShell>
  );
}

import type { BossMedal } from '@epicademie/shared';
import { cupSrc } from '../../design/cups.ts';

/**
 * Trophée d'une matière sur sa tuile du parcours : la coupe du palier gagné, en bas à droite de la
 * relique ; grisée tant qu'aucun trophée n'est gagné (« pas encore »). Décorative : le texte voisin
 * (réservé aux lecteurs d'écran) dit le palier.
 */
export function SubjectTrophyBadge({ tier }: { readonly tier: BossMedal | null }) {
  return (
    <img
      decoding="async"
      src={cupSrc(tier ?? 'bronze')}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`pointer-events-none absolute right-[0%] bottom-[2%] w-[38%] object-contain select-none ${
        tier ? '' : 'grayscale opacity-70'
      }`}
    />
  );
}

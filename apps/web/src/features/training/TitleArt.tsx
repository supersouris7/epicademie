import type { BossMedal } from '@epicademie/shared';
import { cupSrc } from '../../design/cups.ts';

/** Images des titres. Décoratives : le titre est écrit à côté. */

/** Coupe d'un titre de matière (au bout du chemin des chapitres, et nulle part ailleurs). */
export function SubjectCup({ tier, size }: { readonly tier: BossMedal; readonly size: number }) {
  return (
    <img
      decoding="async"
      src={cupSrc(tier)}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className="object-contain select-none"
    />
  );
}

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

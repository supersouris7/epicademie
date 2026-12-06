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

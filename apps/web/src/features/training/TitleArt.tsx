import type { BossMedal } from '@epicademie/shared';
import { cupSrc } from '../../design/cups.ts';
import { FRAME_BOX, frameSrc } from '../../design/frames.ts';

/** Images des titres. Décoratives : le titre est écrit à côté. */

/** Coupe d'un titre de matière (au bout du chemin des chapitres, et nulle part ailleurs). */
export function SubjectCup({ tier, size }: { readonly tier: BossMedal; readonly size: number }) {
  return (
    <img
      src={cupSrc(tier)}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className="object-contain select-none"
    />
  );
}

/** Contour d'avatar gagné avec un titre de classe. */
export function ClassFrame({ tier, size }: { readonly tier: BossMedal; readonly size: number }) {
  return (
    <img
      src={frameSrc(tier)}
      alt=""
      width={size}
      height={Math.round((size * FRAME_BOX.height) / FRAME_BOX.width)}
      draggable={false}
      className="h-auto select-none"
    />
  );
}

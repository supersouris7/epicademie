import type { BossMedal } from '@epicademie/shared';
import { BELT_BOX, beltSrc, emblemSrc, insigniaSrc, insigniaSubject, type Belt } from '../../../design/titles.ts';

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

interface BeltArtProps {
  /** Ceinture portée : « base » sans titre de classe, sinon le palier choisi. */
  readonly belt: Belt;
  /** Insigne du titre de matière dans l'emplacement rond (prioritaire sur l'emblème). */
  readonly insignia?: { readonly target: string; readonly tier: BossMedal } | null;
  /** Emblème du titre de classe dans l'emplacement rond (liste des titres, annonce de gain). */
  readonly emblem?: BossMedal | null;
  /** Largeur de la ceinture (réduite si la place manque). */
  readonly size: number;
}

/**
 * Ceinture du titre de classe porté, avec dans son emplacement rond l'insigne du titre de matière
 * choisi (ou l'emblème du titre de classe), vide si aucun (docs/adr/0070).
 */
export function BeltArt({ belt, insignia, emblem, size }: BeltArtProps) {
  const subject = insignia ? insigniaSubject(insignia.target) : null;
  const slot = insignia && subject ? insigniaSrc(subject, insignia.tier) : emblem ? emblemSrc(emblem) : null;
  return (
    <div
      className="relative max-w-full shrink-0"
      style={{ width: size, aspectRatio: `${BELT_BOX.width} / ${BELT_BOX.height}` }}
    >
      <img
        src={beltSrc(belt)}
        alt=""
        data-belt={belt}
        draggable={false}
        decoding="async"
        className="absolute inset-0 h-full w-full select-none"
      />
      {slot && (
        <span
          className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 [&>img]:!h-full [&>img]:!w-full"
          style={{ width: percent(BELT_BOX.slot, BELT_BOX.width), height: percent(BELT_BOX.slot, BELT_BOX.height) }}
        >
          <img
            src={slot}
            alt=""
            data-slot={insignia && subject ? `insigne-${subject}-${insignia.tier}` : `embleme-${emblem}`}
            draggable={false}
            decoding="async"
            className="h-full w-full object-contain select-none"
          />
        </span>
      )}
    </div>
  );
}

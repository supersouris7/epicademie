import { useCallback } from 'react';
import { useReducedMotionConfig } from 'motion/react';
import { STREAK_CYCLE } from '@epicademie/shared';
import { drawEmbers, drawTrailFire, type Ember, TRACK_Y, TRAIL, VIEW_HEIGHT } from '../../shared/ui/game/fire/fire.ts';
import { type FireScene, useFireCanvas } from '../../shared/ui/game/fire/useFireCanvas.ts';

/** Taille d'une unité du dessin, en `rem` (1 px d'un téléphone) : le feu grandit avec les pastilles. */
const UNIT_REM = 0.0625;
/** Le canvas déborde de la rangée de chaque côté (`rem`) ; les pastilles extrêmes sont à 1 rem du bord. */
const BLEED_REM = 0.5;
const FIRST_PILL = (BLEED_REM + 1) / UNIT_REM;

const STYLE = {
  left: `-${BLEED_REM}rem`,
  width: `calc(100% + ${2 * BLEED_REM}rem)`,
  top: `calc(50% - ${TRACK_Y * UNIT_REM}rem)`,
  height: `${VIEW_HEIGHT * UNIT_REM}rem`,
};

/**
 * Feu continu découpé dans le gris de la partie parcourue (`days` pastilles) ; seules quelques cendres sortent
 * par le haut. Décoratif (la liste dit tout).
 */
export function FireTrail({ days }: { readonly days: number }) {
  const still = useReducedMotionConfig() ?? false;
  const scene = useCallback<FireScene>(
    (width, colors, frozen) => {
      // Pastilles replacées selon la largeur.
      const gap = (width - 2 * FIRST_PILL) / (STREAK_CYCLE - 1);
      const reached = Array.from({ length: days }, (_, i) => FIRST_PILL + i * gap);
      const source = {
        from: FIRST_PILL,
        to: reached.at(-1) ?? FIRST_PILL,
        y: TRACK_Y - TRAIL.pill / 2,
        count: TRAIL.embers,
        scale: 0.6,
      };
      let embers: Ember[] = [];
      return (ctx, t, dt) => {
        drawTrailFire(ctx, t, reached, colors, TRACK_Y);
        if (!frozen) embers = drawEmbers(ctx, dt, embers, source, colors);
      };
    },
    [days],
  );
  const ref = useFireCanvas(VIEW_HEIGHT, scene, still);
  return (
    <canvas
      ref={ref}
      aria-hidden
      data-testid="fire-trail"
      data-days={days}
      data-still={still}
      className="fire-canvas pointer-events-none absolute z-20"
      style={STYLE}
    />
  );
}

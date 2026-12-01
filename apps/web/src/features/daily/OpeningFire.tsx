import { useCallback, useState } from 'react';
import { useReducedMotionConfig } from 'motion/react';
import { STREAK_CYCLE } from '@epicademie/shared';
import { drawEmbers, drawFlames, type Ember } from '../../shared/ui/game/fire/fire.ts';
import { type FireScene, useFireCanvas } from '../../shared/ui/game/fire/useFireCanvas.ts';

/** Hauteur du repère (unités) : une unité fait 2,5 à 4 px, comme la série de l'accueil à l'échelle. */
const VIEW_HEIGHT = 300;
/** Le feu monte du bas en cette durée (s). */
const RISE_S = 1.1;
const EMBERS = 36;

const ease = (x: number) => 1 - Math.pow(1 - x, 3);

/**
 * Grand feu continu qui monte du bas de l'écran d'ouverture : le « feu doux » de la série (même dessin,
 * mêmes teintes, même boucle), plus haut avec les jours et un peu plus au centre. Figé avec les animations
 * réduites.
 */
export function OpeningFire({ days }: { readonly days: number }) {
  const still = useReducedMotionConfig() ?? false;
  const [start] = useState(() => performance.now() / 1000);
  const scene = useCallback<FireScene>(
    (width, colors, frozen) => {
      const strength = 0.55 + 0.45 * (Math.min(days, STREAK_CYCLE) / STREAK_CYCLE);
      let embers: Ember[] = [];
      return (ctx, t, dt) => {
        const rise = frozen ? 1 : Math.min(1, (t - start) / RISE_S);
        const reach = VIEW_HEIGHT * (0.2 + 0.16 * strength) * 1.3 * ease(rise);
        drawFlames(
          ctx,
          t,
          {
            from: -30,
            to: width + 30,
            bottom: VIEW_HEIGHT + 10,
            lip: 0,
            belly: 0,
            edge: 20,
            speed: 0.9,
            rough: 0.5,
            // Un peu plus haut au centre.
            height: (x) => reach * (1 + 0.35 * Math.exp(-Math.pow((x - width / 2) / (width * 0.28), 2))),
          },
          colors,
        );
        if (frozen) return;
        const source = { from: 0, to: width, y: VIEW_HEIGHT - 20, count: Math.round(EMBERS * ease(rise)), scale: 0.7 };
        embers = drawEmbers(ctx, dt, embers, source, colors);
      };
    },
    [days, start],
  );
  const ref = useFireCanvas(VIEW_HEIGHT, scene, still);
  return (
    <canvas
      ref={ref}
      aria-hidden
      data-testid="opening-fire"
      data-still={still}
      className="fire-canvas pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
